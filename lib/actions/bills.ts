"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import type { BillActionState, BillField } from "@/lib/bill-form-state";
import { customerFormSchema } from "@/lib/validators/customer";
import { billFormSchema, readBillForm } from "@/lib/validators/bill";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

function getFieldErrors(fields: Partial<Record<BillField, string[]>>) {
  return {
    templateId: fields.templateId?.[0],
    lineItems: fields.lineItems?.[0],
    discount: fields.discount?.[0],
    customerName: fields.customerName?.[0],
    customerPhone: fields.customerPhone?.[0],
  };
}

export async function createBill(
  _previousState: BillActionState,
  formData: FormData,
): Promise<BillActionState> {
  const userId = await requireUserId();
  const parsed = billFormSchema.safeParse(readBillForm(formData));
  if (!parsed.success) {
    return { message: "Please check the bill details and try again.", fieldErrors: getFieldErrors(parsed.error.flatten().fieldErrors) };
  }

  let newCustomer: { name: string; phone: string } | null = null;
  if (!parsed.data.customerId && (parsed.data.customerName || parsed.data.customerPhone)) {
    const customer = customerFormSchema.safeParse({ name: parsed.data.customerName, phone: parsed.data.customerPhone });
    if (!customer.success) {
      const errors = customer.error.flatten().fieldErrors;
      return {
        message: "Please enter both a customer name and a valid phone number, or clear the customer fields.",
        fieldErrors: { customerName: errors.name?.[0], customerPhone: errors.phone?.[0] },
      };
    }
    newCustomer = customer.data;
  }

  const selectedCustomerId = parsed.data.customerId;
  const discount = new Prisma.Decimal(parsed.data.discount);
  const result = await db.$transaction(async (tx) => {
    const template = await tx.template.findFirst({
      where: { id: parsed.data.templateId, userId },
      select: { id: true, shopName: true, address: true, phone: true, gstin: true, footerText: true, layout: true },
    });
    if (!template) return { error: "template" as const };

    const products = await tx.product.findMany({
      where: { userId, id: { in: parsed.data.lineItems.map((line) => line.productId) } },
      select: { id: true, name: true, unitPrice: true, taxRate: true },
    });
    const productsById = new Map(products.map((product) => [product.id, product]));
    if (parsed.data.lineItems.some((line) => !productsById.has(line.productId))) {
      return { error: "product" as const };
    }

    let subtotal = new Prisma.Decimal(0);
    let tax = new Prisma.Decimal(0);
    const billLines = parsed.data.lineItems.map((line) => {
      const product = productsById.get(line.productId);
      if (!product) throw new Error("A validated bill product was not found.");

      const quantity = new Prisma.Decimal(line.quantity);
      const lineTotal = product.unitPrice.mul(quantity).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
      const lineTax = lineTotal.mul(product.taxRate).div(100).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
      subtotal = subtotal.plus(lineTotal);
      tax = tax.plus(lineTax);

      return {
        productName: product.name,
        unitPrice: product.unitPrice,
        taxRate: product.taxRate,
        quantity,
        lineTotal,
      };
    });

    const total = subtotal.plus(tax).minus(discount).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
    if (!total.greaterThan(0)) return { error: "total" as const };

    let customerId: string | null = null;
    let customerName: string | null = null;
    let customerPhone: string | null = null;
    if (selectedCustomerId) {
      const customer = await tx.customer.findFirst({
        where: { id: selectedCustomerId, userId },
        select: { id: true, name: true, phone: true },
      });
      if (!customer) return { error: "customer" as const };
      customerId = customer.id;
      customerName = customer.name;
      customerPhone = customer.phone;
    } else if (newCustomer) {
      const customer = await tx.customer.upsert({
        where: { userId_phone: { userId, phone: newCustomer.phone } },
        create: { userId, name: newCustomer.name, phone: newCustomer.phone },
        update: { name: newCustomer.name },
        select: { id: true, name: true, phone: true },
      });
      customerId = customer.id;
      customerName = customer.name;
      customerPhone = customer.phone;
    }

    const user = await tx.user.update({
      where: { id: userId },
      data: { billSequence: { increment: 1 } },
      select: { billSequence: true },
    });
    const number = `BILL-${String(user.billSequence).padStart(4, "0")}`;

    const bill = await tx.bill.create({
      data: {
        userId,
        number,
        customerId,
        customerName,
        customerPhone,
        shopName: template.shopName,
        address: template.address,
        shopPhone: template.phone,
        shopGstin: template.gstin,
        footerText: template.footerText,
        printLayout: template.layout,
        templateId: template.id,
        subtotal,
        tax,
        discount,
        total,
        lines: { create: billLines },
      },
      select: { id: true, number: true },
    });

    return { bill };
  });

  if ("error" in result) {
    const message = result.error === "template"
      ? "Choose a bill template from your account."
      : result.error === "product"
        ? "One of these products is no longer available in your account. Refresh and try again."
        : result.error === "customer"
          ? "That customer is not available in your account. Choose a customer again."
          : "The total must be greater than zero. Reduce the discount or add a product with a price.";
    return { message, fieldErrors: result.error === "template" ? { templateId: message } : {} };
  }

  revalidatePath("/customers");
  revalidatePath("/bills");
  revalidatePath("/bills/new");
  revalidatePath("/dashboard");
  redirect(`/bills/new?status=created&number=${encodeURIComponent(result.bill.number)}`);
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { ProductActionState, ProductField } from "@/lib/product-form-state";
import { Prisma } from "@/generated/prisma/client";
import { productFormSchema, productIdSchema, readProductForm } from "@/lib/validators/product";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

function getFieldErrors(fields: Partial<Record<ProductField, string[]>>) {
  return {
    name: fields.name?.[0],
    unitPrice: fields.unitPrice?.[0],
    taxRate: fields.taxRate?.[0],
    defaultQuantity: fields.defaultQuantity?.[0],
  };
}

export async function createProduct(
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const userId = await requireUserId();
  const parsed = productFormSchema.safeParse(readProductForm(formData));
  if (!parsed.success) {
    return { message: "Please fix the highlighted fields.", fieldErrors: getFieldErrors(parsed.error.flatten().fieldErrors) };
  }

  await db.product.create({
    data: {
      userId,
      name: parsed.data.name,
      unitPrice: new Prisma.Decimal(parsed.data.unitPrice),
      taxRate: new Prisma.Decimal(parsed.data.taxRate),
      defaultQuantity: new Prisma.Decimal(parsed.data.defaultQuantity),
    },
  });

  revalidatePath("/products");
  revalidatePath("/dashboard");
  redirect("/products?status=created");
}

export async function updateProduct(
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const userId = await requireUserId();
  const id = productIdSchema.safeParse(formData.get("productId"));
  const parsed = productFormSchema.safeParse(readProductForm(formData));
  if (!id.success) return { message: "This product could not be updated.", fieldErrors: {} };
  if (!parsed.success) {
    return { message: "Please fix the highlighted fields.", fieldErrors: getFieldErrors(parsed.error.flatten().fieldErrors) };
  }

  const result = await db.product.updateMany({
    where: { id: id.data, userId },
    data: {
      name: parsed.data.name,
      unitPrice: new Prisma.Decimal(parsed.data.unitPrice),
      taxRate: new Prisma.Decimal(parsed.data.taxRate),
      defaultQuantity: new Prisma.Decimal(parsed.data.defaultQuantity),
    },
  });

  if (result.count === 0) return { message: "This product is not available in your account.", fieldErrors: {} };

  revalidatePath("/products");
  redirect("/products?status=updated");
}

export async function deleteProduct(formData: FormData) {
  const userId = await requireUserId();
  if (formData.get("confirmDelete") !== "yes") redirect("/products?error=not-found");
  const parsedId = productIdSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) redirect("/products?error=not-found");

  const result = await db.product.deleteMany({
    where: { id: parsedId.data, userId },
  });

  if (result.count === 0) redirect("/products?error=not-found");

  revalidatePath("/products");
  revalidatePath("/dashboard");
  redirect("/products?status=deleted");
}

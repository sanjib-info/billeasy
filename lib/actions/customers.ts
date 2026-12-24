"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { CustomerActionState, CustomerField } from "@/lib/customer-form-state";
import { customerFormSchema, customerIdSchema, readCustomerForm } from "@/lib/validators/customer";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

function getFieldErrors(fields: Partial<Record<CustomerField, string[]>>) {
  return {
    name: fields.name?.[0],
    phone: fields.phone?.[0],
  };
}

function isUniqueConstraintError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

function duplicatePhoneState(): CustomerActionState {
  return { message: "That phone number is already saved for a customer in your account.", fieldErrors: { phone: "Use a different phone number." } };
}

export async function createCustomer(
  _previousState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const userId = await requireUserId();
  const parsed = customerFormSchema.safeParse(readCustomerForm(formData));
  if (!parsed.success) {
    return { message: "Please fix the highlighted fields.", fieldErrors: getFieldErrors(parsed.error.flatten().fieldErrors) };
  }

  try {
    await db.customer.create({ data: { ...parsed.data, userId } });
  } catch (error) {
    if (isUniqueConstraintError(error)) return duplicatePhoneState();
    throw error;
  }

  revalidatePath("/customers");
  redirect("/customers?status=created");
}

export async function updateCustomer(
  _previousState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const userId = await requireUserId();
  const id = customerIdSchema.safeParse(formData.get("customerId"));
  const parsed = customerFormSchema.safeParse(readCustomerForm(formData));
  if (!id.success) return { message: "This customer could not be updated.", fieldErrors: {} };
  if (!parsed.success) {
    return { message: "Please fix the highlighted fields.", fieldErrors: getFieldErrors(parsed.error.flatten().fieldErrors) };
  }

  let wasUpdated = false;
  try {
    const result = await db.customer.updateMany({
      where: { id: id.data, userId },
      data: parsed.data,
    });
    wasUpdated = result.count > 0;
  } catch (error) {
    if (isUniqueConstraintError(error)) return duplicatePhoneState();
    throw error;
  }

  if (!wasUpdated) return { message: "This customer is not available in your account.", fieldErrors: {} };

  revalidatePath("/customers");
  redirect("/customers?status=updated");
}

export async function deleteCustomer(formData: FormData) {
  const userId = await requireUserId();
  if (formData.get("confirmDelete") !== "yes") redirect("/customers?error=not-found");
  const id = customerIdSchema.safeParse(formData.get("customerId"));
  if (!id.success) redirect("/customers?error=not-found");

  const result = await db.customer.deleteMany({ where: { id: id.data, userId } });
  if (result.count === 0) redirect("/customers?error=not-found");

  revalidatePath("/customers");
  redirect("/customers?status=deleted");
}

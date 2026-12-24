"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  readTemplateForm,
  templateFormSchema,
  templateIdSchema,
} from "@/lib/validators/template";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function createTemplate(formData: FormData) {
  const userId = await requireUserId();
  const parsed = templateFormSchema.safeParse(readTemplateForm(formData));
  if (!parsed.success) redirect("/templates?error=invalid");

  await db.template.create({
    data: { ...parsed.data, userId },
  });

  revalidatePath("/templates");
  redirect("/templates?status=created");
}

export async function updateTemplate(formData: FormData) {
  const userId = await requireUserId();
  const idResult = templateIdSchema.safeParse({ templateId: formData.get("templateId") });
  const parsed = templateFormSchema.safeParse(readTemplateForm(formData));
  if (!idResult.success || !parsed.success) redirect("/templates?error=invalid");

  const result = await db.template.updateMany({
    where: { id: idResult.data.templateId, userId },
    data: parsed.data,
  });

  if (result.count === 0) redirect("/templates?error=not-found");

  revalidatePath("/templates");
  redirect("/templates?status=updated");
}

export async function deleteTemplate(formData: FormData) {
  const userId = await requireUserId();
  if (formData.get("confirmDelete") !== "yes") redirect("/templates?error=invalid");
  const parsed = templateIdSchema.safeParse({ templateId: formData.get("templateId") });
  if (!parsed.success) redirect("/templates?error=invalid");

  const linkedBills = await db.bill.count({ where: { userId, templateId: parsed.data.templateId } });
  if (linkedBills > 0) redirect("/templates?error=in-use");

  let deletedCount = 0;
  try {
    const result = await db.template.deleteMany({
      where: { id: parsed.data.templateId, userId },
    });
    deletedCount = result.count;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2003") {
      redirect("/templates?error=in-use");
    }
    throw error;
  }

  if (deletedCount === 0) redirect("/templates?error=not-found");

  revalidatePath("/templates");
  redirect("/templates?status=deleted");
}

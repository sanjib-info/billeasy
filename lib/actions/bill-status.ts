"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import type { BillStatusActionState } from "@/lib/bill-status";
import { billStatusSchema } from "@/lib/validators/bill-status";

export async function changeBillStatus(
  _previousState: BillStatusActionState,
  formData: FormData,
): Promise<BillStatusActionState> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const parsed = billStatusSchema.safeParse({
    intent: formData.get("intent"),
    billId: formData.get("billId"),
    paymentMode: formData.get("paymentMode"),
    confirmation: formData.get("confirmation"),
  });
  if (!parsed.success) return { message: "Choose a payment mode or confirm the change and try again.", success: false };

  const input = parsed.data;
  const markingPaid = input.intent === "mark";
  const previousStatus = markingPaid ? "UNPAID" : "PAID";
  const newStatus = markingPaid ? "PAID" : "UNPAID";

  const changed = await db.$transaction(async (tx) => {
    const result = await tx.bill.updateMany({
      where: { id: input.billId, userId, paymentStatus: previousStatus },
      data: {
        paymentStatus: newStatus,
        paidAt: markingPaid ? new Date() : null,
        paymentMode: input.intent === "mark" ? input.paymentMode : null,
      },
    });
    if (result.count === 0) return false;

    await tx.auditLog.create({
      data: {
        userId,
        billId: input.billId,
        action: markingPaid ? "MARKED_PAID" : "UNMARKED_PAID",
        previousStatus,
        newStatus,
      },
    });
    return true;
  });

  if (!changed) return { message: "This bill is unavailable or its status has already changed. Refresh and try again.", success: false };

  revalidatePath(`/bills/${input.billId}`);
  revalidatePath("/bills");
  revalidatePath("/dashboard");
  return { message: markingPaid ? "Bill marked as paid." : "Bill marked as unpaid.", success: true };
}

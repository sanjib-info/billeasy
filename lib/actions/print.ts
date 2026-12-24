"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { billIdSchema } from "@/lib/validators/bill-status";

export async function requestBillPrint(billId: string) {
  const session = await auth();
  const userId = session?.user?.id;
  const id = billIdSchema.safeParse(billId);
  if (!userId || !id.success) return false;

  const bill = await db.bill.findFirst({
    where: { id: id.data, userId, paymentStatus: "PAID" },
    select: { id: true },
  });
  if (!bill) return false;

  const completion = await db.user.updateMany({
    where: { id: userId, onboardingCompletedAt: null },
    data: { onboardingCompletedAt: new Date() },
  });
  if (completion.count > 0) revalidatePath("/dashboard");

  return true;
}

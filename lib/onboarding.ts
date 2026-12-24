import { db } from "@/lib/db";

export async function getOnboarding(userId: string) {
  const user = await db.user.findFirst({
    where: { id: userId },
    select: { onboardingCompletedAt: true },
  });
  if (!user || user.onboardingCompletedAt) return null;

  const [products, bills, paidChanges] = await Promise.all([
    db.product.count({ where: { userId } }),
    db.bill.count({ where: { userId } }),
    db.auditLog.count({ where: { userId, action: "MARKED_PAID" } }),
  ]);

  return {
    // A saved bill also shows that a product was added, even if it was later removed.
    hasProduct: products > 0 || bills > 0,
    hasBill: bills > 0,
    hasMarkedPaid: paidChanges > 0,
  };
}

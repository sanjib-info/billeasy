import { db } from "@/lib/db";

export function findPaidBill(userId: string, id: string) {
  return db.bill.findFirst({
    where: { id, userId, paymentStatus: "PAID" },
    select: {
      number: true, shopName: true, address: true, shopPhone: true, shopGstin: true, footerText: true,
      customerName: true, customerPhone: true, createdAt: true,
      subtotal: true, tax: true, discount: true, total: true,
      lines: { select: { productName: true, quantity: true, unitPrice: true, lineTotal: true } },
    },
  });
}

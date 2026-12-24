import { dashboardDateRanges } from "@/lib/dashboard-dates";
import { db } from "@/lib/db";

async function billPeriod(userId: string, createdAt: { gte: Date; lt: Date }) {
  const groups = await db.bill.groupBy({
    by: ["paymentStatus"],
    where: { userId, createdAt },
    _count: { _all: true },
    _sum: { total: true },
  });
  const paid = groups.find((group) => group.paymentStatus === "PAID");
  return {
    count: groups.reduce((count, group) => count + group._count._all, 0),
    paidTotal: paid?._sum.total?.toFixed(2) ?? "0.00",
  };
}

export async function getDashboardStats(userId: string, now: Date) {
  const dates = dashboardDateRanges(now);
  const [today, month, newCustomers, customerGroups, topProducts] = await Promise.all([
    billPeriod(userId, dates.today),
    billPeriod(userId, dates.month),
    db.customer.count({ where: { userId, createdAt: dates.last30Days } }),
    db.bill.groupBy({
      by: ["customerId"],
      where: { userId, customerId: { not: null }, customer: { is: { userId } } },
      _count: { _all: true },
    }),
    db.billLine.groupBy({
      by: ["productName"],
      where: { bill: { userId, createdAt: dates.month } },
      _sum: { quantity: true },
      orderBy: [{ _sum: { quantity: "desc" } }, { productName: "asc" }],
      take: 5,
    }),
  ]);

  const hasBills = month.count > 0 || await db.bill.count({ where: { userId } }) > 0;
  const nextStep = hasBills ? null : await db.product.count({ where: { userId } }) > 0 ? "create-bill" : "add-product";

  return {
    today, month, newCustomers, nextStep,
    repeatCustomers: customerGroups.filter((group) => group._count._all >= 2).length,
    potentialCustomers: customerGroups.filter((group) => group._count._all === 1).length,
    topProducts: topProducts.map((group) => ({
      name: group.productName,
      quantity: group._sum.quantity?.toString() ?? "0",
    })),
  };
}

import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Prisma } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { BillStatusBadge } from "@/components/bill-status-badge";
import { EmptyState } from "@/components/app/empty-state";
import { formatBillTime } from "@/lib/bill-format";
import { billHistoryUrl, billsPerPage } from "@/lib/bill-history";
import { db } from "@/lib/db";
import { billHistorySchema } from "@/lib/validators/bill-history";

type BillsPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function BillsPage({ searchParams }: BillsPageProps) {
  return (
    <Suspense fallback={<p>Loading bill history…</p>}>
      <BillHistory searchParams={searchParams} />
    </Suspense>
  );
}

async function BillHistory({ searchParams }: BillsPageProps) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const filters = billHistorySchema.parse(await searchParams);
  const where: Prisma.BillWhereInput = { userId };
  if (filters.q) {
    where.OR = [
      { number: { contains: filters.q } },
      { customerName: { contains: filters.q } },
    ];
  }
  if (filters.status !== "all") {
    where.paymentStatus = filters.status === "paid" ? "PAID" : "UNPAID";
  }

  const count = await db.bill.count({ where });
  const pageCount = Math.max(1, Math.ceil(count / billsPerPage));
  const page = Math.min(filters.page, pageCount);
  const bills = await db.bill.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * billsPerPage,
    take: billsPerPage,
    select: { id: true, number: true, customerName: true, total: true, paymentStatus: true, createdAt: true },
  });

  return (
    <section className="bill-workspace">
      <div className="bill-row">
        <h1 className="bill-title">Bills</h1>
        <Link href="/bills/new" className="bill-button">Create a bill</Link>
      </div>
      <Form action="/bills" key={`${filters.q}-${filters.status}`} className="bill-filter-form">
        <label className="bill-stack">
          Bill number or customer name
          <input name="q" defaultValue={filters.q} maxLength={100} className="bill-field" placeholder="Search bills" />
        </label>
        <label className="bill-stack">
          Status
          <select name="status" defaultValue={filters.status} className="bill-field">
            <option value="all">All statuses</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </label>
        <button type="submit" className="bill-secondary-button">Filter bills</button>
      </Form>
      {bills.length === 0 ? (
        filters.q || filters.status !== "all" ? (
          <EmptyState title="No matching bills" description="Clear the filters to see your bill history." href="/bills" action="Clear filters" />
        ) : (
          <EmptyState title="No bills yet" description="Create a bill to start keeping your sales records." href="/bills/new" action="Create your first bill" />
        )
      ) : (
        <div className="bill-panel">
          <h2 className="bill-section-title">Your bills</h2>
          <ul className="bill-stack">
            {bills.map((bill) => (
              <li key={bill.id} className="bill-row bill-rule">
                <div className="bill-stack">
                  <Link href={`/bills/${bill.id}`} className="bill-link">{bill.number}</Link>
                  <p className="bill-muted">{bill.customerName ?? "Walk-in customer"} · {formatBillTime(bill.createdAt)}</p>
                </div>
                <div className="bill-row">
                  <strong>₹{bill.total.toFixed(2)}</strong>
                  <BillStatusBadge status={bill.paymentStatus} />
                </div>
              </li>
            ))}
          </ul>
          <nav aria-label="Bill history pages" className="bill-row bill-pagination">
            {page > 1 && <Link href={billHistoryUrl(filters, page - 1)} className="bill-link">Previous</Link>}
            <span className="bill-muted">Page {page} of {pageCount} · {count} {count === 1 ? "bill" : "bills"}</span>
            {page < pageCount && <Link href={billHistoryUrl(filters, page + 1)} className="bill-link">Next</Link>}
          </nav>
        </div>
      )}
    </section>
  );
}

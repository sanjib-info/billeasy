import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { BillStatusBadge } from "@/components/bill-status-badge";
import { BillStatusForm } from "@/components/bill-status-form";
import { BillPrintView } from "@/components/bill-print-view";
import { paymentModeLabels } from "@/lib/bill-status";
import { formatBillTime } from "@/lib/bill-format";
import { db } from "@/lib/db";
import { billIdSchema } from "@/lib/validators/bill-status";

type BillPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ print?: string | string[] }>;
};

export default function BillPage({ params, searchParams }: BillPageProps) {
  return (
    <Suspense fallback={<p>Loading bill…</p>}>
      <BillDetails params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function BillDetails({ params, searchParams }: BillPageProps) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const { id } = await params;
  const parsedId = billIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const bill = await db.bill.findFirst({
    where: { id: parsedId.data, userId },
    select: {
      id: true, number: true, shopName: true, address: true, customerName: true,
      customerPhone: true, shopPhone: true, shopGstin: true, footerText: true, printLayout: true,
      paymentStatus: true, paymentMode: true, paidAt: true, createdAt: true,
      subtotal: true, tax: true, discount: true, total: true,
      lines: { select: { id: true, productName: true, quantity: true, unitPrice: true, lineTotal: true } },
      auditLogs: {
        where: { userId },
        orderBy: { createdAt: "desc" },
        select: { id: true, action: true, createdAt: true, previousStatus: true, newStatus: true },
      },
    },
  });
  if (!bill) notFound();

  const query = await searchParams;
  if (query.print === "1") {
    if (bill.paymentStatus !== "PAID") redirect(`/bills/${bill.id}`);
    return <BillPrintView bill={bill} />;
  }

  return (
    <section className="bill-workspace">
      <Link href="/bills" className="bill-link">Back to bills</Link>
      <header className="bill-stack">
        <div className="bill-row">
          <h1 className="bill-title">{bill.number}</h1>
          <BillStatusBadge status={bill.paymentStatus} />
        </div>
        <p className="bill-muted">Created {formatBillTime(bill.createdAt)}</p>
        {bill.paymentStatus === "PAID" && (
          <Link href={`/bills/${bill.id}?print=1`} prefetch={false} className="bill-button">Open print view</Link>
        )}
      </header>

      <div className="bill-columns">
        <section className="bill-panel">
          <h2 className="bill-section-title">Bill details</h2>
          <div className="bill-stack">
            <p>{bill.shopName}</p>
            <p className="bill-muted">{bill.address}</p>
            <p>Customer {bill.customerName ?? "Walk-in customer"}</p>
          </div>
          <div className="bill-stack bill-rule">
            {bill.lines.map((line) => (
              <div key={line.id} className="bill-row">
                <span>{line.productName} <span className="bill-muted">× {line.quantity.toString()}</span></span>
                <span>₹{line.lineTotal.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="bill-stack bill-rule">
            <div className="bill-row"><span>Subtotal</span><span>₹{bill.subtotal.toFixed(2)}</span></div>
            <div className="bill-row"><span>Tax</span><span>₹{bill.tax.toFixed(2)}</span></div>
            <div className="bill-row"><span>Discount</span><span>₹{bill.discount.toFixed(2)}</span></div>
            <div className="bill-row"><strong>Total</strong><strong>₹{bill.total.toFixed(2)}</strong></div>
          </div>
        </section>

        <section className="bill-panel">
          <h2 className="bill-section-title">Payment record</h2>
          <p className="bill-muted">Paid is a record you keep. It does not confirm that money arrived.</p>
          {bill.paidAt && bill.paymentMode && (
            <div className="bill-stack">
              <p>Mode {paymentModeLabels[bill.paymentMode]}</p>
              <p className="bill-muted">Marked paid {formatBillTime(bill.paidAt)}</p>
            </div>
          )}
          <BillStatusForm billId={bill.id} status={bill.paymentStatus} />
        </section>
      </div>

      {bill.paymentStatus === "PAID" && (
        <section className="bill-panel">
          <h2 className="bill-section-title">Share or download</h2>
          <div className="bill-row">
            <a href={`/api/bills/${bill.id}/share`} target="_blank" rel="noopener noreferrer" className="bill-secondary-button">
              Share on WhatsApp
            </a>
            <a href={`/api/bills/${bill.id}/download`} download className="bill-secondary-button">Download text bill</a>
          </div>
          <p className="bill-muted">Choose a contact in WhatsApp and review the draft before sending. Customer details are left out of the draft. Long bills share a summary.</p>
        </section>
      )}

      <section className="bill-panel">
        <h2 className="bill-section-title">Status activity</h2>
        {bill.auditLogs.length === 0 ? (
          <p className="bill-muted">No status changes yet.</p>
        ) : (
          <ul className="bill-stack">
            {bill.auditLogs.map((entry) => (
              <li key={entry.id} className="bill-row bill-rule">
                <span>{entry.action === "MARKED_PAID" ? "Marked paid" : "Marked unpaid"}</span>
                <span className="bill-muted">{formatBillTime(entry.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

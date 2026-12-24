import Link from "next/link";
import { PrintButton } from "@/components/print-button";
import { formatBillTime } from "@/lib/bill-format";

type PrintAmount = {
  toFixed: (places: number) => string;
  toString: () => string;
};

type PrintBill = {
  id: string;
  number: string;
  shopName: string;
  address: string;
  shopPhone: string | null;
  shopGstin: string | null;
  footerText: string;
  printLayout: "THERMAL_58" | "THERMAL_80" | "A4";
  customerName: string | null;
  customerPhone: string | null;
  createdAt: Date;
  subtotal: PrintAmount;
  tax: PrintAmount;
  discount: PrintAmount;
  total: PrintAmount;
  lines: { id: string; productName: string; quantity: PrintAmount; unitPrice: PrintAmount; lineTotal: PrintAmount }[];
};

export function BillPrintView({ bill }: { bill: PrintBill }) {
  const isA4 = bill.printLayout === "A4";
  const layoutClass = bill.printLayout === "THERMAL_58"
    ? "print-sheet-58"
    : bill.printLayout === "THERMAL_80" ? "print-sheet-80" : "print-sheet-a4";
  const paperLabel = bill.printLayout === "THERMAL_58" ? "58mm thermal" : bill.printLayout === "THERMAL_80" ? "80mm thermal" : "A4";

  return (
    <section className="print-view">
      <div className="print-controls">
        <Link href={`/bills/${bill.id}`} className="bill-link">Back to bill</Link>
        <p className="bill-muted">Print preview · {paperLabel}</p>
        <PrintButton billId={bill.id} />
      </div>

      <article className={`print-sheet ${layoutClass}`} aria-label="Bill print preview">
        <header className="print-identification">
          <span>Invoice {bill.number}</span>
          <strong>Paid</strong>
        </header>
        <div className="print-shop">
          <h1>{bill.shopName}</h1>
          <p>{bill.address}</p>
          {bill.shopPhone && <p>Phone {bill.shopPhone}</p>}
          {bill.shopGstin && <p>GSTIN {bill.shopGstin}</p>}
        </div>
        <div className="print-customer">
          <p>{formatBillTime(bill.createdAt)}</p>
          {bill.customerName && <p>Customer {bill.customerName}</p>}
          {bill.customerPhone && <p>Phone {bill.customerPhone}</p>}
        </div>

        {isA4 ? (
          <table className="print-table">
            <thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead>
            <tbody>
              {bill.lines.map((line) => (
                <tr key={line.id}>
                  <td>{line.productName}</td><td>{line.quantity.toString()}</td>
                  <td>₹{line.unitPrice.toFixed(2)}</td><td>₹{line.lineTotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <ul className="print-items">
            {bill.lines.map((line) => (
              <li key={line.id}>
                <p>{line.productName}</p>
                <div className="print-pair">
                  <span>{line.quantity.toString()} × ₹{line.unitPrice.toFixed(2)}</span>
                  <span>₹{line.lineTotal.toFixed(2)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="print-totals">
          <div className="print-pair"><span>Subtotal</span><span>₹{bill.subtotal.toFixed(2)}</span></div>
          <div className="print-pair"><span>Tax</span><span>₹{bill.tax.toFixed(2)}</span></div>
          <div className="print-pair"><span>Discount</span><span>₹{bill.discount.toFixed(2)}</span></div>
          <div className="print-pair print-total"><strong>Total</strong><strong>₹{bill.total.toFixed(2)}</strong></div>
        </div>
        <footer className="print-footer">{bill.footerText}</footer>
      </article>
    </section>
  );
}

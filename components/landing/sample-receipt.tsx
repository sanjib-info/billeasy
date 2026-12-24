export type PaperLayout = "thermal58" | "thermal80" | "a4";

const items = [
  { name: "Rice", quantity: 2, amount: "120.00" },
  { name: "Tea", quantity: 1, amount: "90.00" },
  { name: "Soap", quantity: 2, amount: "70.00" },
];

export function SampleReceipt({ layout = "thermal80" }: { layout?: PaperLayout }) {
  return (
    <div className={`sample-receipt sample-receipt-${layout}`} aria-label="Sample bill">
      <div className="receipt-print-line receipt-line-1 receipt-shop">
        <p className="receipt-caption">Sample bill</p>
        <p className="receipt-shop-name">Corner Kirana</p>
        <p>Sample market road</p>
      </div>
      <div className="receipt-print-line receipt-line-2 receipt-identification">
        <span>SAMPLE-0001</span>
        <strong>PAID</strong>
      </div>
      <div className="receipt-print-line receipt-line-3 receipt-item-heading" aria-hidden="true">
        <span>Item</span><span>Qty</span><span>Amount</span>
      </div>
      {items.map((item, index) => (
        <div key={item.name} className={`receipt-print-line receipt-line-${index + 4} receipt-item`}>
          <span>{item.name}</span><span>{item.quantity}</span><span>{item.amount}</span>
        </div>
      ))}
      <div className="receipt-print-line receipt-line-7 receipt-total">
        <strong>Total</strong><strong>₹ 280.00</strong>
      </div>
      <p className="receipt-print-line receipt-line-8 receipt-thanks">Thank you. Visit again.</p>
    </div>
  );
}

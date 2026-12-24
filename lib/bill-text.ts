import { formatBillTime } from "@/lib/bill-format";

type Amount = { toFixed: (places: number) => string; toString: () => string };

export type BillTextData = {
  number: string;
  shopName: string;
  address: string;
  shopPhone: string | null;
  shopGstin: string | null;
  footerText: string;
  customerName: string | null;
  customerPhone: string | null;
  createdAt: Date;
  subtotal: Amount;
  tax: Amount;
  discount: Amount;
  total: Amount;
  lines: { productName: string; quantity: Amount; unitPrice: Amount; lineTotal: Amount }[];
};

function itemLines(bill: BillTextData) {
  return bill.lines.map((line) =>
    `${line.productName} · ${line.quantity.toString()} × ₹${line.unitPrice.toFixed(2)} = ₹${line.lineTotal.toFixed(2)}`,
  );
}

export function formatBillDownload(bill: BillTextData) {
  return [
    `Invoice ${bill.number} · Paid`, bill.shopName, bill.address,
    bill.shopPhone ? `Phone ${bill.shopPhone}` : null,
    bill.shopGstin ? `GSTIN ${bill.shopGstin}` : null,
    formatBillTime(bill.createdAt),
    bill.customerName ? `Customer ${bill.customerName}` : null,
    bill.customerPhone ? `Customer phone ${bill.customerPhone}` : null,
    "", ...itemLines(bill), "",
    `Subtotal ₹${bill.subtotal.toFixed(2)}`, `Tax ₹${bill.tax.toFixed(2)}`,
    `Discount ₹${bill.discount.toFixed(2)}`, `Total ₹${bill.total.toFixed(2)}`,
    "", bill.footerText,
  ].filter((line): line is string => line !== null).join("\n") + "\n";
}

export function billWhatsAppUrl(bill: BillTextData) {
  const heading = `Invoice ${bill.number} from ${bill.shopName} · Paid`;
  const total = `Total ₹${bill.total.toFixed(2)}`;
  const fullMessage = [heading, formatBillTime(bill.createdAt), ...itemLines(bill),
    `Subtotal ₹${bill.subtotal.toFixed(2)}`, `Tax ₹${bill.tax.toFixed(2)}`,
    `Discount ₹${bill.discount.toFixed(2)}`, total].join("\n");
  const encoded = encodeURIComponent(fullMessage);
  const message = encoded.length <= 1800
    ? encoded
    : encodeURIComponent([heading, total, "Download the bill for full item details."].join("\n"));
  return `https://wa.me/?text=${message}`;
}

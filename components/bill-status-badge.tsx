export function BillStatusBadge({ status }: { status: "PAID" | "UNPAID" }) {
  return (
    <span className={`bill-status ${status === "PAID" ? "bill-status-paid" : "bill-status-unpaid"}`}>
      {status === "PAID" ? "Paid" : "Unpaid"}
    </span>
  );
}

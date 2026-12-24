const billDateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export function formatBillTime(date: Date) {
  return `${billDateFormatter.format(date)} IST`;
}

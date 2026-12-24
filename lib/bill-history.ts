import type { BillHistoryFilters } from "@/lib/validators/bill-history";

export const billsPerPage = 10;

export function billHistoryUrl(filters: BillHistoryFilters, page = 1) {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.status !== "all") query.set("status", filters.status);
  if (page > 1) query.set("page", String(page));
  const search = query.toString();
  return search ? `/bills?${search}` : "/bills";
}

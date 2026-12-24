import { z } from "zod";

export const billHistorySchema = z.object({
  q: z.string().trim().max(100).catch(""),
  status: z.enum(["all", "paid", "unpaid"]).catch("all"),
  page: z.string().regex(/^[1-9]\d{0,5}$/).transform(Number).catch(1),
});

export type BillHistoryFilters = z.infer<typeof billHistorySchema>;

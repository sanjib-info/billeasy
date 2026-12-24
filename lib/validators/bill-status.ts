import { z } from "zod";
import { paymentModes } from "@/lib/bill-status";

export const billIdSchema = z.string().trim().min(1).max(191);

export const billStatusSchema = z.discriminatedUnion("intent", [
  z.object({
    intent: z.literal("mark"),
    billId: billIdSchema,
    paymentMode: z.enum(paymentModes),
  }),
  z.object({
    intent: z.literal("unmark"),
    billId: billIdSchema,
    confirmation: z.literal("yes"),
  }),
]);

import { z } from "zod";

const quantitySchema = z
  .string()
  .trim()
  .regex(/^\d{1,7}(?:\.\d{1,3})?$/, "Enter a quantity with up to 3 decimal places.")
  .refine((value) => Number(value) > 0, "Quantity must be greater than 0.");

const discountSchema = z
  .string()
  .trim()
  .regex(/^\d{1,16}(?:\.\d{1,2})?$/, "Enter a discount with up to 2 decimal places.");

const lineItemsSchema = z
  .array(z.object({
    productId: z.string().trim().min(1).max(191),
    quantity: quantitySchema,
  }))
  .min(1, "Add at least one product.")
  .max(100, "A bill can have at most 100 product lines.")
  .refine((lines) => new Set(lines.map((line) => line.productId)).size === lines.length, "Each product should appear only once.");

export const billFormSchema = z.object({
  templateId: z.string().trim().min(1).max(191),
  lineItems: lineItemsSchema,
  discount: discountSchema,
  customerId: z.string().trim().max(191),
  customerName: z.string().trim().max(191),
  customerPhone: z.string().trim().max(30),
});

export function readBillForm(formData: FormData) {
  const rawLines = formData.get("lineItems");
  let lineItems: unknown = null;

  if (typeof rawLines === "string") {
    try {
      lineItems = JSON.parse(rawLines) as unknown;
    } catch {
      lineItems = null;
    }
  }

  return {
    templateId: formData.get("templateId"),
    lineItems,
    discount: formData.get("discount"),
    customerId: formData.get("customerId"),
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
  };
}

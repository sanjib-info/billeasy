import { z } from "zod";

const unitPriceSchema = z
  .string()
  .trim()
  .regex(/^\d{1,8}(?:\.\d{1,2})?$/, "Enter a price with up to 2 decimal places.");

const taxRateSchema = z
  .string()
  .trim()
  .regex(/^\d{1,3}(?:\.\d{1,2})?$/, "Enter a percentage with up to 2 decimal places.")
  .refine((value) => Number(value) <= 100, "Tax rate must be between 0 and 100 percent.");

const defaultQuantitySchema = z
  .string()
  .trim()
  .regex(/^\d{1,7}(?:\.\d{1,3})?$/, "Enter a quantity with up to 3 decimal places.")
  .refine((value) => Number(value) > 0, "Default quantity must be greater than 0.");

export const productFormSchema = z.object({
  name: z.string().trim().min(1, "Enter a product name.").max(191, "Product name is too long."),
  unitPrice: unitPriceSchema,
  taxRate: taxRateSchema,
  defaultQuantity: defaultQuantitySchema,
});

export const productIdSchema = z.string().trim().min(1).max(191);

export function readProductForm(formData: FormData) {
  return {
    name: formData.get("name"),
    unitPrice: formData.get("unitPrice"),
    taxRate: formData.get("taxRate"),
    defaultQuantity: formData.get("defaultQuantity"),
  };
}

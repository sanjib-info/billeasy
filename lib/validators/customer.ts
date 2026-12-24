import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(1, "Enter a phone number.")
  .max(30, "Phone number is too long.")
  .regex(/^\+?[0-9\s()\-]+$/, "Use digits, spaces, parentheses, or hyphens.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, "Enter 7 to 15 digits.")
  .transform((value) => {
    const digits = value.replace(/\D/g, "");
    return value.trim().startsWith("+") ? `+${digits}` : digits;
  });

export const customerFormSchema = z.object({
  name: z.string().trim().min(1, "Enter a customer name.").max(191, "Customer name is too long."),
  phone: phoneSchema,
});

export const customerIdSchema = z.string().trim().min(1).max(191);

export function readCustomerForm(formData: FormData) {
  return {
    name: formData.get("name"),
    phone: formData.get("phone"),
  };
}

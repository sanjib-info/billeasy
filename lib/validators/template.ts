import { z } from "zod";

const optionalText = (maxLength: number) =>
  z
    .preprocess(
      (value) => (typeof value === "string" && value.trim() ? value.trim() : null),
      z.string().max(maxLength).nullable(),
    )
    .transform((value) => value ?? null);

export const templateFormSchema = z.object({
  name: z.string().trim().min(1).max(100),
  shopName: z.string().trim().min(1).max(191),
  address: z.string().trim().min(1).max(500),
  phone: optionalText(30),
  gstin: optionalText(15),
  footerText: z.string().trim().max(255),
  layout: z.enum(["THERMAL_58", "THERMAL_80", "A4"]),
});

export const templateIdSchema = z.object({
  templateId: z.string().trim().min(1).max(191),
});

export function readTemplateForm(formData: FormData) {
  return {
    name: formData.get("name"),
    shopName: formData.get("shopName"),
    address: formData.get("address"),
    phone: formData.get("phone"),
    gstin: formData.get("gstin"),
    footerText: formData.get("footerText"),
    layout: formData.get("layout"),
  };
}

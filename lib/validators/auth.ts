import { z } from "zod";

const validIdentifier = (value: string) => {
  if (z.email().safeParse(value).success) return true;
  const phone = value.replace(/\D/g, "");
  return /^\+?[0-9\s()\-]+$/.test(value) && phone.length >= 7 && phone.length <= 15;
};

export const credentialsSchema = z.object({
  identifier: z.string().trim().min(3).max(191).refine(validIdentifier),
  password: z.string().min(8).max(128),
});

export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return value.trim().startsWith("+") ? `+${digits}` : digits;
}

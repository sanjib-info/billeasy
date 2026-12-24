"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { credentialsSchema, normalizePhone } from "@/lib/validators/auth";

export async function login(formData: FormData) {
  const parsed = credentialsSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect("/login?error=invalid");

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) redirect("/login?error=invalid");
    throw error;
  }
}

export async function signup(formData: FormData) {
  const parsed = credentialsSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect("/signup?error=invalid");

  const identifier = parsed.data.identifier.trim();
  const isEmail = identifier.includes("@");
  const email = isEmail ? identifier.toLowerCase() : null;
  const phone = isEmail ? null : normalizePhone(identifier);
  const existingUser = email
    ? await db.user.findUnique({ where: { email } })
    : await db.user.findUnique({ where: { phone: phone ?? "" } });

  if (existingUser) redirect("/signup?error=exists");

  await db.$transaction(async (transaction) => {
    const user = await transaction.user.create({
      data: {
        email,
        phone,
        passwordHash: hashPassword(parsed.data.password),
      },
    });

    await transaction.template.create({
      data: {
        userId: user.id,
        name: "Default template",
        shopName: "My shop",
        address: "Add your shop address",
        footerText: "Thank you for your business",
        layout: "THERMAL_80",
        isDefault: true,
      },
    });
  });

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) redirect("/login?error=invalid");
    throw error;
  }
}

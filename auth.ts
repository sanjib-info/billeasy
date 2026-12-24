import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { credentialsSchema, normalizePhone } from "@/lib/validators/auth";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";

const thirtyDays = 30 * 24 * 60 * 60;

export const { auth, handlers, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: thirtyDays },
  jwt: { maxAge: thirtyDays },
  providers: [
    Credentials({
      credentials: {
        identifier: { label: "Email or phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const identifier = parsed.data.identifier.trim();
        const isEmail = identifier.includes("@");
        const user = isEmail
          ? await db.user.findUnique({ where: { email: identifier.toLowerCase() } })
          : await db.user.findUnique({ where: { phone: normalizePhone(identifier) } });

        if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.email ?? "BillEasy account",
        };
      },
    }),
  ],
  callbacks: {
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});

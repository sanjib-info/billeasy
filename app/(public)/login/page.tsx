import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { login } from "@/lib/actions/auth";
import { publicOpenGraphImage } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Sign in | BillEasy",
  description: "Sign in to your BillEasy shop workspace with your email or phone.",
  alternates: { canonical: "/login" },
  openGraph: {
    title: "Sign in | BillEasy",
    description: "Sign in to your BillEasy shop workspace.",
    url: "/login",
    images: [publicOpenGraphImage],
  },
};

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<main className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-7xl place-items-center px-5 text-sm text-stone-500 sm:px-8">Loading sign in…</main>}>
      <LoginFormPage searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginFormPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-7xl place-items-center px-5 py-12 sm:px-8">
      <section className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Welcome back</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Sign in to BillEasy</h1>
        <p className="mt-2 text-sm leading-6 text-stone-500">Use the email address or phone number you registered with.</p>
        {error === "invalid" && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">Those details did not match an account. Please try again.</p>}
        <form action={login} className="mt-7 space-y-4">
          <label className="block text-sm font-medium text-stone-700">
            Email or phone
            <input name="identifier" type="text" required autoComplete="username" className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Password
            <input name="password" type="password" required autoComplete="current-password" className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
          </label>
          <button type="submit" className="w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800">Sign in</button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-500">New to BillEasy? <Link className="font-semibold text-emerald-800 hover:underline" href="/signup">Create an account</Link></p>
      </section>
    </main>
  );
}

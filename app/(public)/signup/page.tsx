import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { signup } from "@/lib/actions/auth";
import { publicOpenGraphImage } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Create a free account | BillEasy",
  description: "Create a free BillEasy account for your shop using an email address or phone number.",
  alternates: { canonical: "/signup" },
  openGraph: {
    title: "Create a free account | BillEasy",
    description: "Create a free BillEasy account for your shop.",
    url: "/signup",
    images: [publicOpenGraphImage],
  },
};

type SignupPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default function SignupPage({ searchParams }: SignupPageProps) {
  return (
    <Suspense fallback={<main className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-7xl place-items-center px-5 text-sm text-stone-500 sm:px-8">Loading sign up…</main>}>
      <SignupFormPage searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupFormPage({ searchParams }: SignupPageProps) {
  const { error } = await searchParams;

  return (
    <main className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-7xl place-items-center px-5 py-12 sm:px-8">
      <section className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">Start billing simply</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-stone-500">Sign up with an email address or phone number. Your account is ready for your business.</p>
        {error === "invalid" && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">Enter a valid email or phone number and a password of at least 8 characters.</p>}
        {error === "exists" && <p role="alert" className="mt-5 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-900">An account already uses those details. Try signing in instead.</p>}
        <form action={signup} className="mt-7 space-y-4">
          <label className="block text-sm font-medium text-stone-700">
            Email or phone
            <input name="identifier" type="text" required autoComplete="username" className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Password
            <input name="password" type="password" required minLength={8} autoComplete="new-password" className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
            <span className="mt-1 block text-xs font-normal text-stone-500">Use at least 8 characters.</span>
          </label>
          <button type="submit" className="w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800">Create account</button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-500">Already have an account? <Link className="font-semibold text-emerald-800 hover:underline" href="/login">Sign in</Link></p>
      </section>
    </main>
  );
}

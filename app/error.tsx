"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-7xl place-items-center px-5 py-16 text-center sm:px-8">
      <div><p className="text-sm font-semibold text-red-700">Something went wrong</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">This page hit a snag.</h1><p className="mt-3 text-sm text-stone-500">Try loading the page again. Your account and data are not shown here.</p><div className="mt-7 flex justify-center gap-3"><button onClick={() => reset()} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">Try again</button><Link href="/" className="rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50">Go home</Link></div></div>
    </main>
  );
}

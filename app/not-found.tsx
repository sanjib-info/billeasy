import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-7xl place-items-center px-5 py-16 text-center sm:px-8">
      <div><p className="text-sm font-semibold text-emerald-700">404 · Page not found</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">We could not find that page.</h1><p className="mt-3 text-sm text-stone-500">The link may be old, or the address may have a typo.</p><Link href="/" className="mt-7 inline-flex rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">Go to BillEasy home</Link></div>
    </main>
  );
}

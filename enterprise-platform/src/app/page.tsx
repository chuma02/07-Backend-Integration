import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center px-6">
      <section className="w-full space-y-6 rounded-2xl border border-slate-200 p-8">
        <p className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          Domain: E-commerce (Shopify-style)
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Enterprise Backend Integration Platform</h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Secure API infrastructure, JWT authentication, role-based authorization, server actions,
          SWR data fetching, and audit-aware operational flows.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard" className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            Open Dashboard
          </Link>
          <Link href="/login" className="rounded border border-slate-300 px-4 py-2 text-sm">
            Login
          </Link>
          <Link href="/register" className="rounded border border-slate-300 px-4 py-2 text-sm">
            Register
          </Link>
        </div>
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-sans text-2xl font-bold">Something went wrong on the dashboard</h1>
      <p className="mt-3 text-muted">
        Your last change may not have saved. Try again, and if it keeps happening, check that all the Supabase setup SQL files
        (schema.sql, portal.sql, pairings.sql) have been run.
      </p>
      <div className="mt-6 flex justify-center gap-4">
        <button onClick={reset} className="bg-dark px-5 py-2.5 text-xs font-bold uppercase tracking-[2px] text-on-dark">Try again</button>
        <Link href="/admin" className="border border-line px-5 py-2.5 text-xs font-bold uppercase tracking-[2px]">Back to dashboard</Link>
      </div>
    </div>
  );
}

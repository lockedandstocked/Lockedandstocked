"use client";

import Link from "next/link";

export default function PortalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-sans text-2xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-muted">
        {error.message && !error.digest ? error.message : "Please try again. If it keeps happening, email lockednstockedinquiries@gmail.com."}
      </p>
      <div className="mt-6 flex justify-center gap-4">
        <button onClick={reset} className="bg-dark px-5 py-2.5 text-xs font-bold uppercase tracking-[2px] text-on-dark">Try again</button>
        <Link href="/portal" className="border border-line px-5 py-2.5 text-xs font-bold uppercase tracking-[2px]">Portal home</Link>
      </div>
    </div>
  );
}

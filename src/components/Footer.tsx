"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="bg-gold text-fg">
      <div className="mx-auto max-w-[1200px] px-6 py-14 text-center">
        <a
          href={site.instagram}
          target="_blank"
          rel="noreferrer"
          aria-label="Locked and Stocked on Instagram"
          className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-dark text-gold transition hover:bg-black"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
          </svg>
        </a>
        <p className="mt-6 text-[15px] font-bold uppercase tracking-[0.2em]">Locked and Stocked</p>
        <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          <Link href="/student-signup" className="underline-offset-4 hover:underline">Student Sign Up</Link>
          <Link href="/become-a-mentor" className="underline-offset-4 hover:underline">Become a Mentor</Link>
          <Link href="/eligibility-privacy" className="underline-offset-4 hover:underline">Eligibility &amp; Privacy</Link>
          <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">{site.email}</a>
        </div>
        <div className="mt-10 space-y-3 text-left text-[11px] font-bold uppercase tracking-[0.2em] text-fg/80">
          <p>Copyright © {new Date().getFullYear()} Locked and Stocked - All Rights Reserved.</p>
          <p>- Website created by Marcus McGregor Jr. &amp; Minchan Kim</p>
        </div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav } from "@/lib/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 bg-page">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-end px-4 xl:justify-center">
        <nav className="hidden items-center gap-7 xl:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap text-[11px] uppercase tracking-[1.6px] transition xl:text-xs xl:tracking-[2px] hover:text-gold-ink ${active(item.href) ? "text-fg" : "text-muted"}`}
            >
              {active(item.href) && <span aria-hidden>– </span>}
              {item.label}
            </Link>
          ))}
          <Link
            href="/portal"
            className={`whitespace-nowrap border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[1.6px] transition xl:text-xs xl:tracking-[2px] ${
              pathname.startsWith("/portal") ? "border-dark bg-dark text-on-dark" : "border-fg text-fg hover:bg-dark hover:text-on-dark"
            }`}
          >
            Log In
          </Link>
        </nav>

        <Link
          href="/portal"
          className="mr-2 border border-fg px-3 py-1.5 text-[11px] font-bold uppercase tracking-[1.6px] xl:hidden"
        >
          Log In
        </Link>
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          className="p-2 text-fg xl:hidden"
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav className="border-t border-line bg-page px-4 pb-4 xl:hidden">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block border-b border-line py-4 text-sm uppercase tracking-[2px] last:border-0 ${active(item.href) ? "text-fg" : "text-muted"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

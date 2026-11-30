import Link from "next/link";

/** Short notice that online programs are for students 13 and older. */
export function AgeNotice({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const style = tone === "dark" ? "border-gold/60 text-white/85" : "border-gold bg-cream text-fg/85";
  return (
    <p className={`border-l-4 px-4 py-3 text-sm ${style} ${className}`}>
      <strong>Students 13 and older:</strong> online sign-up, the student portal, online tutoring and mentorship, and our
      boarding school application program are for students 13+.{" "}
      <Link href="/eligibility-privacy" className="underline underline-offset-2">Eligibility &amp; Privacy</Link>
    </p>
  );
}

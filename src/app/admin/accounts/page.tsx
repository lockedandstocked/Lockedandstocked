import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db, roleLabel, type Profile } from "@/lib/portal/access";
import { getAdminUser } from "@/lib/supabase/server";
import { approveAccount, setAccountStatus } from "./actions";

export const metadata: Metadata = { title: "Portal accounts", robots: { index: false } };
export const dynamic = "force-dynamic";

type S = { id: string; student_first_name: string; student_last_name: string; grade: string; guardian_email: string; student_email: string | null; city: string };
type T = { id: string; first_name: string; last_name: string; email: string; school: string };

const badge: Record<string, string> = {
  pending: "bg-gold/50 text-fg",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-zinc-200 text-zinc-600",
};

export default async function Accounts({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  if (!(await getAdminUser())) redirect("/admin/login");
  const { show } = await searchParams;
  const filter = show === "all" ? "all" : "pending";

  const [pRes, sRes, tRes, lRes] = await Promise.all([
    db().from("profiles").select("*").order("created_at", { ascending: false }),
    db().from("students").select("id, student_first_name, student_last_name, grade, guardian_email, student_email, city").order("student_last_name"),
    db().from("tutors").select("id, first_name, last_name, email, school").order("last_name"),
    db().from("guardian_links").select("profile_id, student_id"),
  ]);
  const all = (pRes.data ?? []) as Profile[];
  const profiles = filter === "all" ? all : all.filter((p) => p.status === "pending");
  const students = (sRes.data ?? []) as S[];
  const tutors = (tRes.data ?? []) as T[];
  const links = lRes.data ?? [];
  const pendingCount = all.filter((p) => p.status === "pending").length;
  const sName = (s: S) => `${s.student_first_name} ${s.student_last_name} · Grade ${s.grade} · ${s.city}`;

  return (
    <div className="min-h-screen bg-page">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 text-sm">
          <span className="font-medium">Portal accounts</span>
          <div className="flex gap-4">
            <Link href="/admin" className="underline underline-offset-2">← Sign-ups dashboard</Link>
            <Link href="/portal" className="underline underline-offset-2">Open portal</Link>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-8">
        {pRes.error && (
          <p className="border border-red-600/40 p-4 text-sm text-red-700">
            Couldn&apos;t load accounts: {pRes.error.message}. Has <code>supabase/portal.sql</code> been run?
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/accounts" className={`rounded-full px-4 py-1.5 text-sm ${filter === "pending" ? "bg-dark text-on-dark" : "border border-line"}`}>
            Waiting for approval ({pendingCount})
          </Link>
          <Link href="/admin/accounts?show=all" className={`rounded-full px-4 py-1.5 text-sm ${filter === "all" ? "bg-dark text-on-dark" : "border border-line"}`}>
            All accounts ({all.length})
          </Link>
        </div>
        <p className="text-sm text-muted">
          Approving links an account to a student or tutor record from the sign-up forms, then emails them that they can log in.
          Suggested matches (same email) are pre-selected. Double-check before approving: approved accounts can see that student&apos;s documents.
        </p>
        {profiles.length === 0 && <div className="border border-dashed border-line p-10 text-center text-muted">Nothing here right now.</div>}
        {profiles.map((p) => {
          const email = p.email.toLowerCase();
          const myLinks = links.filter((l) => l.profile_id === p.id).map((l) => l.student_id as string);
          const suggestedStudent = p.student_id ?? students.find((s) => s.student_email?.toLowerCase() === email)?.id ?? "";
          const suggestedTutor = p.tutor_id ?? tutors.find((t) => t.email.toLowerCase() === email)?.id ?? "";
          const suggestedKids = myLinks.length ? myLinks : students.filter((s) => s.guardian_email.toLowerCase() === email).map((s) => s.id);
          return (
            <div key={p.id} className="border border-line p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold">{p.full_name}</p>
                  <p className="text-sm text-muted">
                    {roleLabel[p.role]} · {p.email} · signed up {new Date(p.created_at).toLocaleDateString()}
                  </p>
                  {p.details && <p className="mt-1 text-sm">{p.details}</p>}
                </div>
                <span className={`px-2.5 py-0.5 text-xs font-semibold capitalize ${badge[p.status]}`}>{p.status}</span>
              </div>
              <form action={approveAccount} className="mt-4 space-y-3">
                <input type="hidden" name="profile_id" value={p.id} />
                {p.role === "student" && (
                  <select name="student_id" defaultValue={suggestedStudent} className="field" required>
                    <option value="">Link to which student record?</option>
                    {students.map((s) => <option key={s.id} value={s.id}>{sName(s)}</option>)}
                  </select>
                )}
                {p.role === "tutor" && (
                  <select name="tutor_id" defaultValue={suggestedTutor} className="field" required>
                    <option value="">Link to which tutor record?</option>
                    {tutors.map((t) => <option key={t.id} value={t.id}>{t.first_name} {t.last_name} · {t.school} · {t.email}</option>)}
                  </select>
                )}
                {p.role === "guardian" && (
                  <fieldset className="max-h-56 space-y-1 overflow-y-auto border border-line p-3">
                    <legend className="px-1 text-sm font-semibold">Which student(s) is this the parent/guardian of?</legend>
                    {students.map((s) => (
                      <label key={s.id} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" name="student_ids" value={s.id} defaultChecked={suggestedKids.includes(s.id)} className="accent-[#161616]" />
                        {sName(s)}
                      </label>
                    ))}
                  </fieldset>
                )}
                {(p.role === "student" ? students.length : p.role === "tutor" ? tutors.length : students.length) === 0 ? (
                  <p className="text-sm text-red-700">
                    No {p.role === "tutor" ? "tutor" : "student"} records yet. Ask them to fill out the {p.role === "tutor" ? "Become a Mentor" : "Student Sign Up"} form first.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button className="bg-dark px-4 py-2 text-xs font-bold uppercase tracking-[2px] text-on-dark hover:bg-black">
                      {p.status === "approved" ? "Save links" : "Approve"}
                    </button>
                  </div>
                )}
              </form>
              <div className="mt-2 flex gap-3">
                {p.status !== "rejected" && (
                  <form action={setAccountStatus}>
                    <input type="hidden" name="profile_id" value={p.id} />
                    <input type="hidden" name="status" value="rejected" />
                    <button className="text-xs text-muted underline underline-offset-2 hover:text-red-700">{p.status === "approved" ? "Revoke access" : "Reject"}</button>
                  </form>
                )}
                {p.status === "rejected" && (
                  <form action={setAccountStatus}>
                    <input type="hidden" name="profile_id" value={p.id} />
                    <input type="hidden" name="status" value="pending" />
                    <button className="text-xs text-muted underline underline-offset-2">Move back to pending</button>
                  </form>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

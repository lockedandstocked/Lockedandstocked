import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";
import { signOut } from "./auth-actions";
import { listPairs } from "@/lib/pairings";
import { AddStudentForm, AddTutorForm, DeleteButton, TutorPicker } from "./AdminForms";
import { updateRecord } from "./data-actions";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

type Row = Record<string, string | string[] | boolean | null>;

const statusColor: Record<string, string> = {
  new: "bg-gold/50 text-fg",
  contacted: "bg-sky-100 text-sky-800",
  matched: "bg-violet-100 text-violet-800",
  onboarded: "bg-violet-100 text-violet-800",
  active: "bg-emerald-100 text-emerald-800",
  waitlist: "bg-orange-100 text-orange-800",
  inactive: "bg-zinc-200 text-zinc-600",
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; city?: string; status?: string; q?: string; error?: string }> }) {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  const sp = await searchParams;
  const tab = sp.tab === "tutors" ? "tutors" : "students";
  const db = supabaseAdmin()!;

  const [students, tutors] = await Promise.all([
    db.from("students").select("*").order("created_at", { ascending: false }).limit(1000),
    db.from("tutors").select("*").order("created_at", { ascending: false }).limit(1000),
  ]);
  const allStudents = (students.data ?? []) as Row[];
  const allTutors = (tutors.data ?? []) as Row[];
  const tutorName = new Map(allTutors.map((t) => [t.id as string, `${t.first_name} ${t.last_name}`]));
  const pairs = await listPairs();
  const tutorsOf = (studentId: string) => pairs.filter((p) => p.student_id === studentId).map((p) => p.tutor_id);
  const studentCount = (tutorId: string) => pairs.filter((p) => p.tutor_id === tutorId).length;
  const tutorOptions = allTutors.map((t) => ({ id: t.id as string, name: `${t.first_name} ${t.last_name} · ${t.city}` }));

  let rows = tab === "students" ? allStudents : allTutors;
  if (sp.city) rows = rows.filter((r) => r.city === sp.city);
  if (sp.status) rows = rows.filter((r) => r.status === sp.status);
  if (sp.q) {
    const q = sp.q.toLowerCase();
    rows = rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }

  const kpis = [
    { label: "Students", value: allStudents.length },
    { label: "New students", value: allStudents.filter((s) => s.status === "new").length },
    { label: "Tutors", value: allTutors.length },
    { label: "Active matches", value: allStudents.filter((s) => tutorsOf(s.id as string).length > 0 && ["matched", "active"].includes(s.status as string)).length },
  ];
  const statuses = tab === "students" ? ["new", "contacted", "matched", "active", "waitlist", "inactive"] : ["new", "contacted", "onboarded", "active", "waitlist", "inactive"];
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams({ tab, ...(sp.city && { city: sp.city }), ...(sp.status && { status: sp.status }), ...(sp.q && { q: sp.q }) });
    Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    return `/admin?${p}`;
  };

  return (
    <div className="min-h-screen bg-page">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-gold font-logo text-xs font-bold text-fg">L&amp;S</span>
            <span className="text-sm font-medium">Staff dashboard</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted">
            <span className="hidden sm:inline">{user.email}</span>
            <Link href="/admin/accounts" className="font-semibold text-fg underline underline-offset-2">Portal accounts</Link>
            <form action={signOut}><button className="hover:text-gold-ink">Sign out</button></form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-xl border border-line bg-surface p-4">
              <p className="text-xs uppercase tracking-wider text-muted">{k.label}</p>
              <p className="mt-1 text-3xl font-semibold">{k.value}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["students", "tutors"] as const).map((t) => (
            <Link key={t} href={`/admin?tab=${t}`} className={`rounded-full px-4 py-1.5 text-sm capitalize ${tab === t ? "bg-dark text-on-dark" : "border border-line text-fg/70 hover:text-gold-ink"}`}>
              {t}
            </Link>
          ))}
          <form className="ml-auto flex flex-wrap gap-2" action="/admin">
            <input type="hidden" name="tab" value={tab} />
            <input name="q" defaultValue={sp.q} placeholder="Search…" className="field !w-44 !py-1.5 text-sm" />
            <select name="city" defaultValue={sp.city ?? ""} className="field !w-40 !py-1.5 text-sm">
              <option value="">All cities</option>
              {["Hartford", "New York City", "Boston", "Other"].map((c) => <option key={c}>{c}</option>)}
            </select>
            <select name="status" defaultValue={sp.status ?? ""} className="field !w-36 !py-1.5 text-sm">
              <option value="">All statuses</option>
              {statuses.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="rounded-full border border-line px-4 text-sm hover:border-fg hover:text-gold-ink">Filter</button>
            <a href={`/admin/export?table=${tab}`} className="rounded-full border border-line px-4 py-1.5 text-sm hover:border-fg hover:text-gold-ink">Export CSV</a>
          </form>
        </div>

        {sp.error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-600/40 bg-red-50 p-4 text-sm text-red-800" role="alert">
            <span>Couldn&apos;t save: {sp.error}</span>
            <Link href={`/admin?tab=${tab}`} className="underline underline-offset-2">Dismiss</Link>
          </div>
        )}
        {(students.error || tutors.error) && (
          <p className="rounded-xl border border-red-400/40 p-4 text-sm text-red-700">
            Couldn&apos;t load data: {students.error?.message ?? tutors.error?.message}. Did you run supabase/schema.sql?
          </p>
        )}

        <p className="text-sm text-muted">
          {rows.length} {tab}
          {(sp.city || sp.status || sp.q) && <> · <Link href={qs({ city: undefined, status: undefined, q: undefined })} className="text-gold-ink">clear filters</Link></>}
        </p>

        {tab === "students" ? (
          <AddStudentForm tutors={tutorOptions} />
        ) : (
          <AddTutorForm />
        )}

        <div className="space-y-3">
          {rows.length === 0 && <div className="rounded-xl border border-dashed border-line p-10 text-center text-muted">No sign-ups yet.</div>}
          {rows.map((r) => (
            <details key={r.id as string} className="group rounded-xl border border-line bg-surface open:border-line">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 p-4">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor[r.status as string]}`}>{r.status as string}</span>
                <span className="font-medium">
                  {tab === "students" ? `${r.student_first_name} ${r.student_last_name}` : `${r.first_name} ${r.last_name}`}
                </span>
                <span className="text-sm text-muted">
                  {tab === "students" ? `Grade ${r.grade}` : (r.school as string)} · {r.city as string}
                </span>
                <span className="text-sm text-muted">{(r.programs as string[]).join(", ")}</span>
                {tab === "students" && tutorsOf(r.id as string).length > 0 && (
                  <span className="text-sm text-violet-800">↔ {tutorsOf(r.id as string).map((t) => tutorName.get(t)).join(", ")}</span>
                )}
                {tab === "tutors" && studentCount(r.id as string) > 0 && (
                  <span className="text-sm text-violet-800">↔ {studentCount(r.id as string)} student{studentCount(r.id as string) === 1 ? "" : "s"}</span>
                )}
                <span className="ml-auto text-xs text-muted">{new Date(r.created_at as string).toLocaleDateString()}</span>
              </summary>
              <div className="grid gap-6 border-t border-line p-4 md:grid-cols-2">
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                  {Object.entries(r)
                    .filter(([k, v]) => v !== null && v !== "" && !["id", "status", "staff_notes", "assigned_tutor"].includes(k))
                    .map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="text-muted">{k.replace(/_/g, " ")}</dt>
                        <dd className="break-words">{Array.isArray(v) ? v.join(", ") : typeof v === "boolean" ? (v ? "yes" : "no") : k === "created_at" ? new Date(v as string).toLocaleString() : String(v)}</dd>
                      </div>
                    ))}
                </dl>
                <form action={updateRecord} className="space-y-3">
                  {tab === "tutors" && (
                    <div className="text-sm">
                      <p className="text-xs uppercase tracking-wider text-muted">Paired students</p>
                      <p className="mt-1">
                        {pairs.filter((p) => p.tutor_id === r.id).map((p) => {
                          const st = allStudents.find((s) => s.id === p.student_id);
                          return st ? `${st.student_first_name} ${st.student_last_name}` : null;
                        }).filter(Boolean).join(", ") || "None yet. Pair them from a student's row."}
                      </p>
                    </div>
                  )}
                  <input type="hidden" name="table" value={tab} />
                  <input type="hidden" name="id" value={r.id as string} />
                  <label className="block text-xs uppercase tracking-wider text-muted">Status</label>
                  <select name="status" defaultValue={r.status as string} className="field">
                    {statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  {tab === "students" && (
                    <>
                      <label className="block text-xs uppercase tracking-wider text-muted">Matched tutors</label>
                      <TutorPicker tutors={tutorOptions} selected={tutorsOf(r.id as string)} />
                    </>
                  )}
                  <label className="block text-xs uppercase tracking-wider text-muted">Staff notes</label>
                  <textarea name="staff_notes" defaultValue={(r.staff_notes as string) ?? ""} rows={3} className="field" />
                  <button className="rounded-full bg-dark px-5 py-2 text-sm font-medium text-on-dark hover:bg-black">Save</button>
                  {tab === "students" && (
                    <Link href={`/portal/students/${r.id}`} className="ml-3 text-sm underline underline-offset-2">Open in portal →</Link>
                  )}
                </form>
                <div className="border-t border-line pt-3 md:col-span-2">
                  <DeleteButton
                    table={tab}
                    id={r.id as string}
                    name={tab === "students" ? `${r.student_first_name} ${r.student_last_name}` : `${r.first_name} ${r.last_name}`}
                  />
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { addAssignment, addComment, deleteAssignment, deleteDocument, deleteSession, logSession, setAssignmentStatus, updateAssignment } from "@/app/portal/actions";
import { ConfirmForm } from "@/components/portal/ConfirmForm";
import { PortalBar } from "@/components/portal/PortalBar";
import { UploadForm } from "@/components/portal/UploadForm";
import { db, getViewer, isUuid, roleForStudent, roleLabel, type ViewerRole } from "@/lib/portal/access";
import { listPairs } from "@/lib/pairings";

export const metadata: Metadata = { title: "Student", robots: { index: false } };
export const dynamic = "force-dynamic";

type Student = {
  id: string;
  student_first_name: string;
  student_last_name: string;
  grade: string;
  school: string | null;
  city: string;
  programs: string[];
  subjects: string | null;
  languages: string | null;
  guardian_name: string;
  guardian_email: string;
  guardian_phone: string | null;
};
type Tutor = { id: string; first_name: string; last_name: string; email: string; school: string };
type Assignment = { id: string; title: string; description: string | null; due_date: string | null; status: string; created_by_name: string | null; created_at: string };
type Doc = { id: string; file_name: string; kind: string; size_bytes: number | null; uploader_name: string | null; uploaded_by: string | null; assignment_id: string | null; created_at: string };
type Comment = { id: string; body: string; author_name: string; author_role: ViewerRole; document_id: string | null; assignment_id: string | null; created_at: string };
type Session = { id: string; session_date: string; minutes: number; notes: string | null; logged_by: string | null; logged_by_name: string | null };

const statusStyle: Record<string, string> = {
  assigned: "bg-gold/50 text-fg",
  submitted: "bg-sky-100 text-sky-800",
  done: "bg-emerald-100 text-emerald-800",
};
const kindLabel: Record<string, string> = {
  essay: "Essay",
  transcript: "Transcript",
  assignment: "Assignment work",
  recommendation: "Recommendation",
  other: "Other",
};
const fmtDate = (d: string) => new Date(d.length === 10 ? `${d}T12:00:00` : d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const fmtSize = (b: number | null) => (b == null ? "" : b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="border border-line">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-5 py-3">
        <h2 className="font-sans text-lg font-bold">{title}</h2>
        {aside}
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

function SmallButton({ children, tone = "dark" }: { children: React.ReactNode; tone?: "dark" | "light" }) {
  return (
    <button
      className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] transition ${
        tone === "dark" ? "bg-dark text-on-dark hover:bg-black" : "border border-line hover:border-fg"
      }`}
    >
      {children}
    </button>
  );
}

function Thread({ studentId, comments, documentId, assignmentId, label }: { studentId: string; comments: Comment[]; documentId?: string; assignmentId?: string; label: string }) {
  return (
    <details className="group">
      <summary className="cursor-pointer list-none text-sm font-semibold text-gold-ink hover:underline">
        {comments.length ? `Feedback (${comments.length})` : "Add feedback"} <span className="group-open:hidden">▾</span>
        <span className="hidden group-open:inline">▴</span>
      </summary>
      <div className="mt-3 space-y-3 border-l-2 border-gold pl-4">
        {comments.map((c) => (
          <div key={c.id} className="text-sm">
            <p className="text-xs text-muted">
              <span className="font-semibold text-fg">{c.author_name}</span> · {roleLabel[c.author_role] ?? c.author_role} · {fmtDate(c.created_at)}
            </p>
            <p className="mt-1 whitespace-pre-wrap">{c.body}</p>
          </div>
        ))}
        <form action={addComment} className="space-y-2">
          <input type="hidden" name="student_id" value={studentId} />
          {documentId && <input type="hidden" name="document_id" value={documentId} />}
          {assignmentId && <input type="hidden" name="assignment_id" value={assignmentId} />}
          <textarea name="body" rows={2} required className="field text-sm" placeholder={`Write feedback on ${label}…`} />
          <SmallButton>Post</SmallButton>
        </form>
      </div>
    </details>
  );
}

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer) redirect(`/portal/login?next=/portal/students/${id}`);
  if (!isUuid(id)) notFound();
  const role = await roleForStudent(viewer, id);
  if (!role) notFound();

  const client = db();
  const { data: student } = await client.from("students").select("*").eq("id", id).maybeSingle<Student>();
  if (!student) notFound();

  const tutorIds = (await listPairs({ studentIds: [id] })).map((p) => p.tutor_id);
  const [tutorRes, aRes, dRes, cRes, sRes] = await Promise.all([
    tutorIds.length
      ? client.from("tutors").select("id, first_name, last_name, email, school").in("id", tutorIds)
      : Promise.resolve({ data: [] as Tutor[] }),
    client.from("assignments").select("*").eq("student_id", id).order("created_at", { ascending: false }),
    client.from("documents").select("*").eq("student_id", id).order("created_at", { ascending: false }),
    client.from("comments").select("*").eq("student_id", id).order("created_at"),
    client.from("tutoring_sessions").select("*").eq("student_id", id).order("session_date", { ascending: false }),
  ]);
  const tutors = ((tutorRes.data ?? []) as Tutor[]).sort((a, b) => tutorIds.indexOf(a.id) - tutorIds.indexOf(b.id));
  const assignments = (aRes.data ?? []) as Assignment[];
  const docs = (dRes.data ?? []) as Doc[];
  const comments = (cRes.data ?? []) as Comment[];
  const sessions = (sRes.data ?? []) as Session[];
  const isTutorSide = role === "tutor" || role === "admin";
  const totalMinutes = sessions.reduce((t, s) => t + s.minutes, 0);
  const generalComments = comments.filter((c) => !c.document_id && !c.assignment_id);
  const today = new Date().toISOString().slice(0, 10);
  const hidden = <input type="hidden" name="student_id" value={id} />;

  return (
    <>
      <PortalBar viewer={viewer} />
      <div className="mx-auto max-w-[1000px] space-y-6 px-4 py-10">
        <div>
          {(role !== "student") && (
            <Link href="/portal" className="text-sm text-muted underline underline-offset-2 hover:text-fg">← All students</Link>
          )}
          <h1 className="mt-2 font-sans text-3xl font-bold sm:text-4xl">
            {student.student_first_name} {student.student_last_name}
          </h1>
          <p className="mt-1 text-muted">
            Grade {student.grade}
            {student.school ? ` · ${student.school}` : ""} · {student.city}
          </p>
        </div>

        {/* Pairing */}
        <Section title="Pairing">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-muted">{tutors.length > 1 ? "Tutors / mentors" : "Tutor / mentor"}</p>
              {tutors.length ? (
                <ul className="space-y-3">
                  {tutors.map((t) => (
                    <li key={t.id}>
                      <p className="mt-1 text-lg font-semibold">{t.first_name} {t.last_name}</p>
                      <p className="text-sm text-muted">{t.school}</p>
                      <a href={`mailto:${t.email}`} className="text-sm underline underline-offset-2">{t.email}</a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-muted">{isTutorSide ? "No tutor paired yet." : "Not paired yet. Our team will match you soon."}</p>
              )}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-muted">{isTutorSide ? "Family contact" : "Focus"}</p>
              {isTutorSide ? (
                <>
                  <p className="mt-1 text-lg font-semibold">{student.guardian_name}</p>
                  <a href={`mailto:${student.guardian_email}`} className="block text-sm underline underline-offset-2">{student.guardian_email}</a>
                  {student.guardian_phone && <p className="text-sm text-muted">{student.guardian_phone}</p>}
                </>
              ) : null}
              <p className="mt-2 text-sm text-muted">
                {[student.subjects, student.languages && `Languages: ${student.languages}`].filter(Boolean).join(" · ") || "—"}
              </p>
            </div>
          </div>
        </Section>

        {/* Assignments */}
        <Section title="Assignments" aside={<span className="text-sm text-muted">{assignments.filter((a) => a.status !== "done").length} open</span>}>
          {isTutorSide && (
            <details className="border border-line bg-cream p-4">
              <summary className="cursor-pointer text-sm font-semibold">+ New assignment</summary>
              <form action={addAssignment} className="mt-3 space-y-3">
                {hidden}
                <input name="title" required maxLength={200} className="field" placeholder="Title, e.g. Draft your personal essay" />
                <textarea name="description" rows={3} className="field" placeholder="Instructions (optional)" />
                <label className="flex items-center gap-3 text-sm">
                  Due date <input type="date" name="due_date" className="field !w-auto" />
                </label>
                <SmallButton>Post assignment</SmallButton>
              </form>
            </details>
          )}
          {assignments.length === 0 && <p className="text-muted">No assignments yet.</p>}
          {assignments.map((a) => {
            const overdue = a.due_date && a.status === "assigned" && a.due_date < today;
            const attached = docs.filter((d) => d.assignment_id === a.id);
            return (
              <div key={a.id} className="border border-line p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{a.title}</p>
                    <p className="text-xs text-muted">
                      {a.due_date ? <span className={overdue ? "font-semibold text-red-700" : ""}>Due {fmtDate(a.due_date)}{overdue ? " (overdue)" : ""} · </span> : null}
                      from {a.created_by_name ?? "staff"}
                    </p>
                  </div>
                  <span className={`px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyle[a.status]}`}>{a.status}</span>
                </div>
                {a.description && <p className="mt-2 whitespace-pre-wrap text-sm">{a.description}</p>}
                {attached.length > 0 && (
                  <p className="mt-2 text-sm">
                    Attached:{" "}
                    {attached.map((d, i) => (
                      <span key={d.id}>
                        {i > 0 && ", "}
                        <a href={`/portal/documents/${d.id}`} className="underline underline-offset-2">{d.file_name}</a>
                      </span>
                    ))}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {!isTutorSide && a.status === "assigned" && (
                    <form action={setAssignmentStatus}>
                      {hidden}
                      <input type="hidden" name="assignment_id" value={a.id} />
                      <input type="hidden" name="status" value="submitted" />
                      <SmallButton>Mark as submitted</SmallButton>
                    </form>
                  )}
                  {isTutorSide &&
                    (["assigned", "submitted", "done"] as const)
                      .filter((s) => s !== a.status)
                      .map((s) => (
                        <form key={s} action={setAssignmentStatus}>
                          {hidden}
                          <input type="hidden" name="assignment_id" value={a.id} />
                          <input type="hidden" name="status" value={s} />
                          <SmallButton tone="light">{s === "done" ? "Mark done" : s === "submitted" ? "Mark submitted" : "Reopen"}</SmallButton>
                        </form>
                      ))}
                  {isTutorSide && (
                    <ConfirmForm
                      action={deleteAssignment}
                      fields={{ student_id: id, assignment_id: a.id }}
                      message={`Delete "${a.title}"? Its feedback will be deleted too, and the student will no longer see it. Uploaded files stay in Documents. This can't be undone.`}
                    >
                      <button className="border border-red-700 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-red-700 transition hover:bg-red-700 hover:text-white">
                        Delete
                      </button>
                    </ConfirmForm>
                  )}
                </div>
                {isTutorSide && (
                  <details className="mt-3 border border-line bg-cream p-4">
                    <summary className="cursor-pointer text-sm font-semibold">Edit assignment</summary>
                    <form action={updateAssignment} className="mt-3 space-y-3">
                      {hidden}
                      <input type="hidden" name="assignment_id" value={a.id} />
                      <input name="title" required maxLength={200} defaultValue={a.title} className="field" aria-label="Title" />
                      <textarea name="description" rows={3} defaultValue={a.description ?? ""} className="field" placeholder="Instructions (optional)" aria-label="Instructions" />
                      <label className="flex flex-wrap items-center gap-3 text-sm">
                        Due date <input type="date" name="due_date" defaultValue={a.due_date ?? ""} className="field !w-auto" />
                        <span className="text-xs text-muted">Clear it to remove the due date.</span>
                      </label>
                      <SmallButton>Save changes</SmallButton>
                    </form>
                  </details>
                )}
                <div className="mt-3">
                  <Thread studentId={id} comments={comments.filter((c) => c.assignment_id === a.id)} assignmentId={a.id} label="this assignment" />
                </div>
              </div>
            );
          })}
        </Section>

        {/* Documents */}
        <Section title="Documents" aside={<span className="text-sm text-muted">Transcripts, essays and more</span>}>
          <UploadForm studentId={id} assignments={assignments.filter((a) => a.status !== "done").map((a) => ({ id: a.id, title: a.title }))} />
          {docs.length === 0 && <p className="text-muted">No documents yet.</p>}
          {docs.map((d) => (
            <div key={d.id} className="border border-line p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <a href={`/portal/documents/${d.id}`} className="break-all font-semibold underline underline-offset-2 hover:text-gold-ink">{d.file_name}</a>
                  <p className="text-xs text-muted">
                    {kindLabel[d.kind] ?? d.kind} · {fmtSize(d.size_bytes)} · {d.uploader_name ?? "Unknown"} · {fmtDate(d.created_at)}
                  </p>
                </div>
                {(role === "admin" || d.uploaded_by === viewer.userId) && (
                  <form action={deleteDocument}>
                    {hidden}
                    <input type="hidden" name="document_id" value={d.id} />
                    <button className="text-xs text-muted underline underline-offset-2 hover:text-red-700">Delete</button>
                  </form>
                )}
              </div>
              <div className="mt-3">
                <Thread studentId={id} comments={comments.filter((c) => c.document_id === d.id)} documentId={d.id} label="this document" />
              </div>
            </div>
          ))}
        </Section>

        {/* Sessions */}
        <Section title="Tutoring sessions" aside={<span className="text-sm text-muted">{(totalMinutes / 60).toFixed(1)} hours total</span>}>
          {isTutorSide && (
            <form action={logSession} className="grid gap-3 border border-line bg-cream p-4 sm:grid-cols-[auto_auto_1fr_auto] sm:items-end">
              {hidden}
              <label className="text-sm">
                Date
                <input type="date" name="session_date" required defaultValue={today} className="field mt-1" />
              </label>
              <label className="text-sm">
                Minutes
                <input type="number" name="minutes" required min={1} max={600} defaultValue={60} className="field mt-1 sm:!w-28" />
              </label>
              <label className="text-sm">
                What you covered
                <input name="notes" maxLength={2000} className="field mt-1" placeholder="e.g. Linear equations, essay outline" />
              </label>
              <SmallButton>Log session</SmallButton>
            </form>
          )}
          {sessions.length === 0 && <p className="text-muted">No sessions logged yet.</p>}
          {sessions.length > 0 && (
            <ul className="divide-y divide-line border border-line">
              {sessions.map((s) => (
                <li key={s.id} className="flex flex-wrap items-start justify-between gap-2 p-3 text-sm">
                  <div>
                    <p className="font-semibold">
                      {fmtDate(s.session_date)} · {s.minutes} min
                    </p>
                    {s.notes && <p className="text-muted">{s.notes}</p>}
                    <p className="text-xs text-muted">Logged by {s.logged_by_name ?? "staff"}</p>
                  </div>
                  {isTutorSide && (role === "admin" || s.logged_by === viewer.userId) && (
                    <form action={deleteSession}>
                      {hidden}
                      <input type="hidden" name="session_id" value={s.id} />
                      <button className="text-xs text-muted underline underline-offset-2 hover:text-red-700">Delete</button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* General messages */}
        <Section title="Notes & messages">
          <p className="text-sm text-muted">A shared space for the student, family, tutor and staff.</p>
          <Thread studentId={id} comments={generalComments} label="anything" />
        </Section>
      </div>
    </>
  );
}

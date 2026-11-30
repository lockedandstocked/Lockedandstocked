import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PortalBar } from "@/components/portal/PortalBar";
import { accessibleStudentIds, db, getViewer, isActive } from "@/lib/portal/access";

export const metadata: Metadata = { title: "Portal", robots: { index: false } };
export const dynamic = "force-dynamic";

type StudentRow = { id: string; student_first_name: string; student_last_name: string; grade: string; school: string | null; city: string };

export default async function PortalHome() {
  const viewer = await getViewer();
  if (!viewer) redirect("/portal/login");

  if (!isActive(viewer)) {
    const rejected = viewer.profile?.status === "rejected";
    return (
      <>
        <PortalBar viewer={viewer} />
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <h1 className="font-sans text-3xl font-bold">{rejected ? "Account not approved" : "Thanks for signing up!"}</h1>
          <p className="mt-4 text-muted">
            {rejected
              ? "We weren't able to approve this account. If you think this is a mistake, email us at lockednstockedinquiries@gmail.com."
              : viewer.profile
                ? "Our team is reviewing your account and linking it to the right student or tutor. We'll email you as soon as it's ready, usually within a few days."
                : "We couldn't find a profile for this login. Please email lockednstockedinquiries@gmail.com and we'll sort it out."}
          </p>
          {!rejected && viewer.profile?.role !== "tutor" && (
            <p className="mt-4 text-sm text-muted">
              Haven&apos;t filled out the student sign-up form yet?{" "}
              <Link href="/student-signup" className="font-semibold text-fg underline underline-offset-2">Do that here</Link>. It helps us approve you faster.
            </p>
          )}
        </div>
      </>
    );
  }

  const ids = await accessibleStudentIds(viewer);
  // Students, and families with one child, go straight to that student's page.
  if (ids !== "all" && ids.length === 1 && viewer.profile?.role !== "tutor") redirect(`/portal/students/${ids[0]}`);

  let query = db().from("students").select("id, student_first_name, student_last_name, grade, school, city").order("student_last_name");
  if (ids !== "all") query = query.in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
  const { data } = await query;
  const students = (data ?? []) as StudentRow[];

  // Tutors see their total logged hours.
  let minutes = 0;
  if (viewer.profile?.role === "tutor") {
    const { data: s } = await db().from("tutoring_sessions").select("minutes").eq("logged_by", viewer.userId);
    minutes = (s ?? []).reduce((t, r) => t + (r.minutes as number), 0);
  }

  const heading = viewer.isAdmin ? "All students" : viewer.profile?.role === "tutor" ? "Your students" : "Your students";
  return (
    <>
      <PortalBar viewer={viewer} />
      <div className="mx-auto max-w-[1000px] px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[2px] text-gold-ink">Welcome, {viewer.name.split(" ")[0]}</p>
            <h1 className="mt-2 font-sans text-3xl font-bold">{heading}</h1>
          </div>
          {viewer.profile?.role === "tutor" && (
            <div className="border border-line px-5 py-3 text-right">
              <p className="text-xs uppercase tracking-[2px] text-muted">Hours logged</p>
              <p className="font-heading text-3xl font-medium">{(minutes / 60).toFixed(1)}</p>
            </div>
          )}
        </div>

        {students.length === 0 ? (
          <div className="mt-8 border border-dashed border-line p-10 text-center text-muted">
            {viewer.profile?.role === "tutor"
              ? "You don't have any paired students yet. Our team will pair you soon."
              : "No students are linked to your account yet. Our team will link them soon."}
          </div>
        ) : (
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {students.map((s) => (
              <li key={s.id}>
                <Link href={`/portal/students/${s.id}`} className="group flex items-center justify-between border border-line p-5 transition hover:border-fg">
                  <span>
                    <span className="block text-lg font-semibold">{s.student_first_name} {s.student_last_name}</span>
                    <span className="text-sm text-muted">Grade {s.grade}{s.school ? ` · ${s.school}` : ""} · {s.city}</span>
                  </span>
                  <span className="grid h-9 w-9 place-items-center bg-dark text-on-dark transition group-hover:bg-black">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

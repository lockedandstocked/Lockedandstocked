import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Student ↔ tutor pairings. A student can have several tutors and a tutor several students.
// They live in the student_tutors table (supabase/pairings.sql). Until that SQL has been run,
// reads fall back to the older one-tutor-per-student column (students.assigned_tutor).

export type Pair = { student_id: string; tutor_id: string };

function db() {
  const client = supabaseAdmin();
  if (!client) throw new Error("Supabase is not configured");
  return client;
}

const missingTable = (err: { code?: string; message?: string } | null) =>
  !!err && (err.code === "42P01" || err.code === "PGRST205" || /student_tutors/.test(err.message ?? ""));

/** All pairings, optionally limited to some students or one tutor. */
export async function listPairs(filter: { studentIds?: string[]; tutorId?: string } = {}): Promise<Pair[]> {
  let q = db().from("student_tutors").select("student_id, tutor_id").order("created_at");
  if (filter.studentIds) q = q.in("student_id", filter.studentIds.length ? filter.studentIds : ["00000000-0000-0000-0000-000000000000"]);
  if (filter.tutorId) q = q.eq("tutor_id", filter.tutorId);
  const { data, error } = await q;
  if (!error) return (data ?? []) as Pair[];
  if (!missingTable(error)) throw new Error(error.message);

  // Fallback before pairings.sql is run.
  let f = db().from("students").select("id, assigned_tutor").not("assigned_tutor", "is", null);
  if (filter.studentIds) f = f.in("id", filter.studentIds.length ? filter.studentIds : ["00000000-0000-0000-0000-000000000000"]);
  if (filter.tutorId) f = f.eq("assigned_tutor", filter.tutorId);
  const { data: old } = await f;
  return (old ?? []).map((r) => ({ student_id: r.id as string, tutor_id: r.assigned_tutor as string }));
}

/** Replace a student's tutors with exactly `tutorIds`. Returns the tutors that are newly added. */
export async function setStudentTutors(studentId: string, tutorIds: string[]): Promise<string[]> {
  const wanted = [...new Set(tutorIds)];
  const current = (await listPairs({ studentIds: [studentId] })).map((p) => p.tutor_id);
  const added = wanted.filter((t) => !current.includes(t));
  const removed = current.filter((t) => !wanted.includes(t));

  const { error: probe } = await db().from("student_tutors").select("student_id", { head: true, count: "exact" }).limit(1);
  if (missingTable(probe)) {
    // pairings.sql not run yet: one tutor still works the old way; more than one needs the new table.
    if (wanted.length > 1) throw new Error("To give a student more than one tutor, run supabase/pairings.sql in Supabase first.");
    await db().from("students").update({ assigned_tutor: wanted[0] ?? null }).eq("id", studentId);
    return added;
  }

  if (removed.length) {
    const { error } = await db().from("student_tutors").delete().eq("student_id", studentId).in("tutor_id", removed);
    if (error) throw new Error(missingTable(error) ? "Run supabase/pairings.sql in Supabase first to enable multiple tutors." : error.message);
  }
  if (added.length) {
    const { error } = await db().from("student_tutors").insert(added.map((tutor_id) => ({ student_id: studentId, tutor_id })));
    if (error) throw new Error(missingTable(error) ? "Run supabase/pairings.sql in Supabase first to enable multiple tutors." : error.message);
  }
  // Keep the older single-tutor column pointing at the first tutor, for anything that still reads it.
  await db().from("students").update({ assigned_tutor: wanted[0] ?? null }).eq("id", studentId);
  return added;
}

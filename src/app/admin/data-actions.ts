"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sendPairingEmails } from "@/lib/email";
import { setStudentTutors } from "@/lib/pairings";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATUSES = {
  students: ["new", "contacted", "matched", "active", "waitlist", "inactive"],
  tutors: ["new", "contacted", "onboarded", "active", "waitlist", "inactive"],
} as const;

export async function updateRecord(fd: FormData) {
  if (!(await getAdminUser())) throw new Error("Not authorized");
  const table = fd.get("table") === "tutors" ? "tutors" : "students";
  const id = String(fd.get("id"));
  const status = String(fd.get("status"));
  const staff_notes = String(fd.get("staff_notes") ?? "").slice(0, 2000) || null;
  if (!(STATUSES[table] as readonly string[]).includes(status)) throw new Error("Bad status");

  let problem = "";
  try {
    const { error } = await supabaseAdmin()!.from(table).update({ status, staff_notes }).eq("id", id);
    if (error) throw new Error(error.message);
    if (table === "students") {
      // A student can have several tutors. Only newly added tutors trigger pairing emails.
      const tutorIds = fd.getAll("tutor_ids").map(String).filter((t) => UUID.test(t));
      const added = await setStudentTutors(id, tutorIds);
      for (const tutorId of added) await notifyPairing(id, tutorId);
    }
  } catch (err) {
    console.error("Dashboard save failed", err);
    problem = err instanceof Error ? err.message : "Something went wrong saving.";
  }
  revalidatePath("/admin");
  // Show problems as a message on the dashboard instead of crashing the page.
  if (problem) redirect(`/admin?tab=${table}&error=${encodeURIComponent(problem.slice(0, 300))}`);
}

/** Emails the student's family and the tutor when a new pairing is made. Never blocks the save. */
async function notifyPairing(studentId: string, tutorId: string) {
  const db = supabaseAdmin()!;
  const [{ data: student }, { data: tutor }] = await Promise.all([
    db.from("students").select("*").eq("id", studentId).maybeSingle(),
    db.from("tutors").select("first_name, last_name, email, school, subjects, languages").eq("id", tutorId).maybeSingle(),
  ]);
  if (student && tutor) await sendPairingEmails(student, tutor);
}

/* ---------- Manually add or remove people ---------- */

export type AddState = { ok?: boolean; message?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const val = (fd: FormData, k: string, max = 300) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};

export async function addStudent(_prev: AddState, fd: FormData): Promise<AddState> {
  if (!(await getAdminUser())) return { message: "Not authorized" };
  const first = val(fd, "first_name", 100);
  const last = val(fd, "last_name", 100);
  const grade = val(fd, "grade", 20);
  const city = val(fd, "city", 100);
  const guardianEmail = val(fd, "guardian_email", 200).toLowerCase();
  const studentEmail = val(fd, "student_email", 200).toLowerCase();
  if (!first || !last || !grade || !city) return { message: "First name, last name, grade and city are required." };
  if (guardianEmail && !EMAIL.test(guardianEmail)) return { message: "Parent/guardian email doesn't look right." };
  if (studentEmail && !EMAIL.test(studentEmail)) return { message: "Student email doesn't look right." };
  const programs = fd.getAll("programs").map(String).filter((p) => ["tutoring", "mentorship", "boarding", "summer"].includes(p));
  const submittedBy = val(fd, "submitted_by", 10);
  const tutorIds = fd.getAll("tutor_ids").map(String).filter((t) => UUID.test(t));
  const { data: created, error } = await supabaseAdmin()!.from("students").insert({
    submitted_by: ["parent", "student", "school"].includes(submittedBy) ? submittedBy : "parent",
    student_first_name: first,
    student_last_name: last,
    grade,
    school: val(fd, "school", 200) || null,
    city,
    programs,
    subjects: val(fd, "subjects", 500) || null,
    guardian_name: val(fd, "guardian_name", 200),
    guardian_email: guardianEmail,
    guardian_phone: val(fd, "guardian_phone", 40) || null,
    student_email: studentEmail || null,
    guardian_consent: fd.get("guardian_consent") === "on",
    status: tutorIds.length ? "matched" : "new",
    staff_notes: ["Added manually by staff.", val(fd, "staff_notes", 2000)].filter(Boolean).join(" "),
  }).select("id").single();
  if (error) return { message: error.message };
  if (created && tutorIds.length) {
    try {
      const added = await setStudentTutors(created.id as string, tutorIds);
      for (const tutorId of added) await notifyPairing(created.id as string, tutorId);
    } catch (err) {
      revalidatePath("/admin");
      return { message: `Added ${first} ${last}, but couldn't save the tutors: ${err instanceof Error ? err.message : "unknown error"}` };
    }
  }
  revalidatePath("/admin");
  return { ok: true, message: `Added ${first} ${last}${tutorIds.length ? " and emailed the pairing" : ""}.` };
}

export async function addTutor(_prev: AddState, fd: FormData): Promise<AddState> {
  if (!(await getAdminUser())) return { message: "Not authorized" };
  const first = val(fd, "first_name", 100);
  const last = val(fd, "last_name", 100);
  const email = val(fd, "email", 200).toLowerCase();
  const school = val(fd, "school", 200);
  const city = val(fd, "city", 100);
  const format = val(fd, "format", 20);
  if (!first || !last || !school || !city) return { message: "First name, last name, school and city are required." };
  if (!EMAIL.test(email)) return { message: "Enter a valid email." };
  const programs = fd.getAll("programs").map(String).filter((p) => ["tutoring", "mentorship", "boarding", "summer"].includes(p));
  const { error } = await supabaseAdmin()!.from("tutors").insert({
    first_name: first,
    last_name: last,
    email,
    phone: val(fd, "phone", 40) || null,
    school,
    city,
    format: ["in_person", "virtual", "either"].includes(format) ? format : "either",
    programs,
    subjects: val(fd, "subjects", 500) || null,
    languages: val(fd, "languages", 200) || null,
    agreed_to_policy: false,
    status: "onboarded",
    staff_notes: ["Added manually by staff.", val(fd, "staff_notes", 2000)].filter(Boolean).join(" "),
  });
  if (error) return { message: error.message };
  revalidatePath("/admin");
  return { ok: true, message: `Added ${first} ${last}.` };
}

/** Permanently removes a student (with their portal files, assignments, feedback and sessions) or a tutor. */
export async function deleteRecord(fd: FormData) {
  if (!(await getAdminUser())) throw new Error("Not authorized");
  const table = fd.get("table") === "tutors" ? "tutors" : "students";
  const id = String(fd.get("id"));
  if (!UUID.test(id)) throw new Error("Invalid record");
  const db = supabaseAdmin()!;
  if (table === "students") {
    // Remove this student's uploaded files from private storage first (the bucket may not exist yet).
    const { data: files } = await db.storage.from("student-documents").list(id, { limit: 1000 });
    if (files?.length) await db.storage.from("student-documents").remove(files.map((f) => `${id}/${f.name}`));
  }
  const { error } = await db.from(table).delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

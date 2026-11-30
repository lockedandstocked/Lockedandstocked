"use server";

import { sendStudentEmails, sendTutorEmails } from "@/lib/email";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(fd: FormData, key: string, max = 500) {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function required(fd: FormData, keys: string[], errors: Record<string, string>) {
  for (const k of keys) if (!text(fd, k)) errors[k] = "Required";
}

async function save(table: "students" | "tutors", row: Record<string, unknown>): Promise<FormState> {
  const db = supabaseAdmin();
  if (!db) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[dev] Supabase not configured; would insert into ${table}:`, row);
      return { ok: true, message: "Saved (dev mode, not stored: connect Supabase to save for real)." };
    }
    return { ok: false, message: "Sign-ups are temporarily unavailable. Please email us instead." };
  }
  const { error } = await db.from(table).insert(row);
  if (error) {
    console.error(`Insert into ${table} failed`, error);
    return { ok: false, message: "Something went wrong saving your sign-up. Please try again or email us." };
  }
  return { ok: true, message: "" };
}

export async function submitStudent(_prev: FormState, fd: FormData): Promise<FormState> {
  // Honeypot: real people never see or fill this field.
  if (text(fd, "website")) return { ok: true, message: "" };

  const errors: Record<string, string> = {};
  required(fd, ["submitted_by", "student_first_name", "student_last_name", "student_email", "grade", "city"], errors);
  const guardianEmail = text(fd, "guardian_email").toLowerCase();
  if (guardianEmail && !EMAIL.test(guardianEmail)) errors.guardian_email = "Enter a valid email";
  const studentEmail = text(fd, "student_email").toLowerCase();
  if (studentEmail && !EMAIL.test(studentEmail)) errors.student_email = "Enter a valid email";
  if (!["7", "8", "9", "10", "11", "12"].includes(text(fd, "grade"))) errors.grade = "Choose grade 7–12";
  const programs = fd.getAll("programs").map(String).slice(0, 10);
  if (programs.length === 0) errors.programs = "Pick at least one";
  // Online programs are for students 13 and older only.
  if (fd.get("age_13") !== "on") errors.age_13 = "Our online programs are for students 13 and older";
  if (fd.get("guardian_consent") !== "on") errors.guardian_consent = "Please agree so we can contact you";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  const row = {
    submitted_by: text(fd, "submitted_by"),
    student_first_name: text(fd, "student_first_name", 100),
    student_last_name: text(fd, "student_last_name", 100),
    grade: text(fd, "grade", 20),
    school: text(fd, "school", 200) || null,
    city: text(fd, "city", 100),
    programs,
    subjects: text(fd, "subjects") || null,
    languages: text(fd, "languages", 200) || null,
    guardian_name: text(fd, "guardian_name", 200),
    guardian_email: guardianEmail, // may be blank: parent info is optional
    guardian_phone: text(fd, "guardian_phone", 40) || null,
    student_email: studentEmail,
    referral_source: text(fd, "referral_source", 200) || null,
    notes: text(fd, "notes", 2000) || null,
    guardian_consent: true,
  };
  const result = await save("students", row);
  // Thank-you email to the family/mentor and an alert to the team, only once the sign-up is saved.
  if (result.ok) await sendStudentEmails(row);
  return result;
}

export async function submitTutor(_prev: FormState, fd: FormData): Promise<FormState> {
  if (text(fd, "website")) return { ok: true, message: "" };

  const errors: Record<string, string> = {};
  required(fd, ["first_name", "last_name", "email", "school", "city", "format"], errors);
  const email = text(fd, "email").toLowerCase();
  if (email && !EMAIL.test(email)) errors.email = "Enter a valid email";
  const programs = fd.getAll("programs").map(String).slice(0, 10);
  if (programs.length === 0) errors.programs = "Pick at least one";
  if (fd.get("agreed_to_policy") !== "on") errors.agreed_to_policy = "Required to volunteer with students";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  const row = {
    first_name: text(fd, "first_name", 100),
    last_name: text(fd, "last_name", 100),
    email,
    phone: text(fd, "phone", 40) || null,
    school: text(fd, "school", 200),
    grad_year: text(fd, "grad_year", 10) || null,
    city: text(fd, "city", 100),
    format: text(fd, "format", 20),
    programs,
    subjects: text(fd, "subjects") || null,
    languages: text(fd, "languages", 200) || null,
    hours_per_week: text(fd, "hours_per_week", 20) || null,
    motivation: text(fd, "motivation", 2000) || null,
    referral_source: text(fd, "referral_source", 200) || null,
    agreed_to_policy: true,
  };
  const result = await save("tutors", row);
  // Thank-you email to the family/mentor and an alert to the team, only once the sign-up is saved.
  if (result.ok) await sendTutorEmails(row);
  return result;
}

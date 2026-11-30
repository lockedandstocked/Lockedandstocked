import "server-only";
import { cache } from "react";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { isAdminEmail, supabaseAuth } from "@/lib/supabase/server";

// Every portal page and action asks this file who the viewer is and which students they may see.
// The database itself is locked (no public access); only this server code reads it, after these checks.

export const DOCS_BUCKET = "student-documents";

export type Role = "student" | "guardian" | "tutor";
export type ViewerRole = Role | "admin";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  status: "pending" | "approved" | "rejected";
  details: string | null;
  student_id: string | null;
  tutor_id: string | null;
  created_at: string;
};

export type Viewer = {
  userId: string;
  email: string;
  name: string;
  isAdmin: boolean;
  profile: Profile | null;
};

export const roleLabel: Record<ViewerRole, string> = {
  student: "Student",
  guardian: "Parent / guardian",
  tutor: "Tutor / mentor",
  admin: "Staff",
};

export function db() {
  const client = supabaseAdmin();
  if (!client) throw new Error("Supabase is not configured");
  return client;
}

/** The signed-in person, or null. Cached for the length of one request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const auth = await supabaseAuth();
  if (!auth) return null;
  const { data } = await auth.auth.getUser();
  const user = data.user;
  if (!user?.email) return null;
  const { data: profile } = await db().from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>();
  return {
    userId: user.id,
    email: user.email,
    name: profile?.full_name || user.email,
    isAdmin: isAdminEmail(user.email),
    profile: profile ?? null,
  };
});

/** True when the viewer can use the portal (staff, or an approved account). */
export function isActive(v: Viewer) {
  return v.isAdmin || v.profile?.status === "approved";
}

/** Student ids this viewer may open, or "all" for staff. */
export async function accessibleStudentIds(v: Viewer): Promise<string[] | "all"> {
  if (v.isAdmin) return "all";
  const p = v.profile;
  if (!p || p.status !== "approved") return [];
  if (p.role === "student") return p.student_id ? [p.student_id] : [];
  if (p.role === "guardian") {
    const { data } = await db().from("guardian_links").select("student_id").eq("profile_id", p.id);
    return (data ?? []).map((r) => r.student_id as string);
  }
  if (p.role === "tutor" && p.tutor_id) {
    const { data } = await db().from("students").select("id").eq("assigned_tutor", p.tutor_id);
    return (data ?? []).map((r) => r.id as string);
  }
  return [];
}

/** How this viewer relates to one student, or null if they have no access to that student. */
export async function roleForStudent(v: Viewer, studentId: string): Promise<ViewerRole | null> {
  if (!isActive(v)) return null;
  const ids = await accessibleStudentIds(v);
  if (ids !== "all" && !ids.includes(studentId)) return null;
  return v.isAdmin ? "admin" : v.profile!.role;
}

/** Throws unless the viewer may access this student. Used by every write action. */
export async function requireStudentAccess(studentId: string, allowed?: ViewerRole[]) {
  const v = await getViewer();
  if (!v) throw new Error("Please log in again.");
  const role = await roleForStudent(v, studentId);
  if (!role) throw new Error("You don't have access to this student.");
  if (allowed && !allowed.includes(role)) throw new Error("You don't have permission to do that.");
  return { viewer: v, role };
}

export const isUuid = (s: unknown): s is string =>
  typeof s === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

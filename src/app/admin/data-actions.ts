"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";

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

  const patch: Record<string, unknown> = { status, staff_notes };
  if (table === "students") patch.assigned_tutor = String(fd.get("assigned_tutor") ?? "") || null;

  const { error } = await supabaseAdmin()!.from(table).update(patch).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}

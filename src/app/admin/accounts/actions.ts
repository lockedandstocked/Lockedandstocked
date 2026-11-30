"use server";

import { revalidatePath } from "next/cache";
import { sendAccountApprovedEmail } from "@/lib/email";
import { db, isUuid, type Profile } from "@/lib/portal/access";
import { getAdminUser } from "@/lib/supabase/server";

async function requireAdmin() {
  if (!(await getAdminUser())) throw new Error("Not authorized");
}

/** Approve (or update) an account and link it to the right student/tutor records. */
export async function approveAccount(fd: FormData) {
  await requireAdmin();
  const id = fd.get("profile_id");
  if (!isUuid(id)) throw new Error("Invalid account");
  const { data: profile } = await db().from("profiles").select("*").eq("id", id).maybeSingle<Profile>();
  if (!profile) throw new Error("Account not found");

  const patch: Partial<Profile> = { status: "approved" };
  if (profile.role === "student") {
    const sid = fd.get("student_id");
    if (!isUuid(sid)) throw new Error("Pick the student record to link this account to.");
    patch.student_id = sid;
  }
  if (profile.role === "tutor") {
    const tid = fd.get("tutor_id");
    if (!isUuid(tid)) throw new Error("Pick the tutor record to link this account to.");
    patch.tutor_id = tid;
  }
  if (profile.role === "guardian") {
    const ids = fd.getAll("student_ids").filter(isUuid);
    if (ids.length === 0) throw new Error("Pick at least one student for this parent or guardian.");
    await db().from("guardian_links").delete().eq("profile_id", id);
    const { error } = await db().from("guardian_links").insert(ids.map((student_id) => ({ profile_id: id, student_id })));
    if (error) throw new Error(error.message);
  }
  const { error } = await db().from("profiles").update(patch).eq("id", id);
  if (error) throw new Error(error.message);
  if (profile.status !== "approved") await sendAccountApprovedEmail(profile);
  revalidatePath("/admin/accounts");
}

export async function setAccountStatus(fd: FormData) {
  await requireAdmin();
  const id = fd.get("profile_id");
  const status = fd.get("status");
  if (!isUuid(id) || (status !== "rejected" && status !== "pending")) throw new Error("Invalid update");
  const { error } = await db().from("profiles").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/accounts");
}

"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db, DOCS_BUCKET, isUuid, requireStudentAccess, roleLabel } from "@/lib/portal/access";

const BUCKET = DOCS_BUCKET;
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ["pdf", "doc", "docx", "txt", "rtf", "odt", "pages", "jpg", "jpeg", "png", "heic", "webp"];
const KINDS = ["transcript", "essay", "assignment", "recommendation", "other"];

const str = (fd: FormData, k: string, max = 500) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};
const studentIdFrom = (fd: FormData) => {
  const id = fd.get("student_id");
  if (!isUuid(id)) throw new Error("Missing student.");
  return id;
};
const refresh = (studentId: string) => revalidatePath(`/portal/students/${studentId}`);

/* ---------- Assignments ---------- */

export async function addAssignment(fd: FormData) {
  const studentId = studentIdFrom(fd);
  const { viewer } = await requireStudentAccess(studentId, ["tutor", "admin"]);
  const title = str(fd, "title", 200);
  if (!title) throw new Error("Give the assignment a title.");
  const due = str(fd, "due_date", 10);
  const { error } = await db().from("assignments").insert({
    student_id: studentId,
    title,
    description: str(fd, "description", 3000) || null,
    due_date: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : null,
    created_by: viewer.userId,
    created_by_name: viewer.name,
  });
  if (error) throw new Error(error.message);
  refresh(studentId);
}

/** Fix a posted assignment's title, instructions or due date. Tutors and staff only. */
export async function updateAssignment(fd: FormData) {
  const studentId = studentIdFrom(fd);
  await requireStudentAccess(studentId, ["tutor", "admin"]);
  const id = fd.get("assignment_id");
  if (!isUuid(id)) throw new Error("Invalid assignment.");
  const title = str(fd, "title", 200);
  if (!title) throw new Error("The assignment needs a title.");
  const due = str(fd, "due_date", 10);
  const { error } = await db()
    .from("assignments")
    .update({
      title,
      description: str(fd, "description", 3000) || null,
      due_date: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : null,
    })
    .eq("id", id)
    .eq("student_id", studentId);
  if (error) throw new Error(error.message);
  refresh(studentId);
}

export async function setAssignmentStatus(fd: FormData) {
  const studentId = studentIdFrom(fd);
  const { role } = await requireStudentAccess(studentId);
  const id = fd.get("assignment_id");
  const status = str(fd, "status", 20);
  if (!isUuid(id) || !["assigned", "submitted", "done"].includes(status)) throw new Error("Invalid update.");
  // Students and families can only mark work as submitted; tutors and staff can set any status.
  if ((role === "student" || role === "guardian") && status !== "submitted") throw new Error("Only tutors can change that.");
  const { error } = await db().from("assignments").update({ status }).eq("id", id).eq("student_id", studentId);
  if (error) throw new Error(error.message);
  refresh(studentId);
}

export async function deleteAssignment(fd: FormData) {
  const studentId = studentIdFrom(fd);
  await requireStudentAccess(studentId, ["tutor", "admin"]);
  const id = fd.get("assignment_id");
  if (!isUuid(id)) throw new Error("Invalid assignment.");
  const { error } = await db().from("assignments").delete().eq("id", id).eq("student_id", studentId);
  if (error) throw new Error(error.message);
  refresh(studentId);
}

/* ---------- Documents ---------- */

/** Step 1 of an upload: check access and file, then hand back a one-time upload link for this exact path. */
export async function createUploadUrl(input: { studentId: string; fileName: string; size: number }) {
  if (!isUuid(input.studentId)) throw new Error("Missing student.");
  await requireStudentAccess(input.studentId);
  const ext = input.fileName.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED.includes(ext)) throw new Error(`That file type isn't supported. Use: ${ALLOWED.join(", ")}.`);
  if (!(input.size > 0) || input.size > MAX_BYTES) throw new Error("Files must be under 10 MB.");
  const safe = input.fileName.replace(/[^\w.-]+/g, "_").slice(-100);
  const path = `${input.studentId}/${randomUUID()}-${safe}`;
  const { data, error } = await db().storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) throw new Error("Couldn't start the upload. Has the portal setup SQL been run?");
  return { path: data.path, token: data.token };
}

/** Step 2 of an upload: after the file is in storage, record it so it shows up in the portal. */
export async function recordDocument(input: {
  studentId: string;
  path: string;
  fileName: string;
  size: number;
  kind: string;
  assignmentId?: string;
}) {
  if (!isUuid(input.studentId) || !input.path.startsWith(`${input.studentId}/`)) throw new Error("Invalid upload.");
  const { viewer, role } = await requireStudentAccess(input.studentId);
  const { error: missing } = await db().storage.from(BUCKET).createSignedUrl(input.path, 30);
  if (missing) throw new Error("The upload didn't finish. Please try again.");
  const { error } = await db().from("documents").insert({
    student_id: input.studentId,
    assignment_id: isUuid(input.assignmentId) ? input.assignmentId : null,
    uploaded_by: viewer.userId,
    uploader_name: `${viewer.name} (${roleLabel[role]})`,
    kind: KINDS.includes(input.kind) ? input.kind : "other",
    file_path: input.path,
    file_name: input.fileName.slice(0, 200),
    size_bytes: Math.round(input.size),
  });
  if (error) throw new Error(error.message);
  // Uploading work for an assignment marks it as submitted.
  if (isUuid(input.assignmentId) && (role === "student" || role === "guardian")) {
    await db().from("assignments").update({ status: "submitted" }).eq("id", input.assignmentId).eq("student_id", input.studentId).eq("status", "assigned");
  }
  refresh(input.studentId);
}

export async function deleteDocument(fd: FormData) {
  const studentId = studentIdFrom(fd);
  const { viewer, role } = await requireStudentAccess(studentId);
  const id = fd.get("document_id");
  if (!isUuid(id)) throw new Error("Invalid document.");
  const { data: doc } = await db().from("documents").select("file_path, uploaded_by").eq("id", id).eq("student_id", studentId).maybeSingle();
  if (!doc) throw new Error("Document not found.");
  if (role !== "admin" && doc.uploaded_by !== viewer.userId) throw new Error("Only the person who uploaded it (or staff) can delete it.");
  await db().storage.from(BUCKET).remove([doc.file_path]);
  await db().from("documents").delete().eq("id", id);
  refresh(studentId);
}

/* ---------- Feedback ---------- */

export async function addComment(fd: FormData) {
  const studentId = studentIdFrom(fd);
  const { viewer, role } = await requireStudentAccess(studentId);
  const body = str(fd, "body", 4000);
  if (!body) return;
  const documentId = fd.get("document_id");
  const assignmentId = fd.get("assignment_id");
  const { error } = await db().from("comments").insert({
    student_id: studentId,
    document_id: isUuid(documentId) ? documentId : null,
    assignment_id: isUuid(assignmentId) ? assignmentId : null,
    author_id: viewer.userId,
    author_name: viewer.name,
    author_role: role,
    body,
  });
  if (error) throw new Error(error.message);
  refresh(studentId);
}

/* ---------- Tutoring sessions ---------- */

export async function logSession(fd: FormData) {
  const studentId = studentIdFrom(fd);
  const { viewer } = await requireStudentAccess(studentId, ["tutor", "admin"]);
  const date = str(fd, "session_date", 10);
  const minutes = Number(str(fd, "minutes", 4));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Pick the session date.");
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) throw new Error("Minutes must be between 1 and 600.");
  const { data: student } = await db().from("students").select("assigned_tutor").eq("id", studentId).maybeSingle();
  const { error } = await db().from("tutoring_sessions").insert({
    student_id: studentId,
    tutor_id: viewer.profile?.tutor_id ?? student?.assigned_tutor ?? null,
    logged_by: viewer.userId,
    logged_by_name: viewer.name,
    session_date: date,
    minutes,
    notes: str(fd, "notes", 2000) || null,
  });
  if (error) throw new Error(error.message);
  refresh(studentId);
}

export async function deleteSession(fd: FormData) {
  const studentId = studentIdFrom(fd);
  const { viewer, role } = await requireStudentAccess(studentId, ["tutor", "admin"]);
  const id = fd.get("session_id");
  if (!isUuid(id)) throw new Error("Invalid session.");
  let q = db().from("tutoring_sessions").delete().eq("id", id).eq("student_id", studentId);
  if (role !== "admin") q = q.eq("logged_by", viewer.userId);
  const { error } = await q;
  if (error) throw new Error(error.message);
  refresh(studentId);
}

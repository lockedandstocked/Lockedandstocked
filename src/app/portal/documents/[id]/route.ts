import { NextResponse } from "next/server";
import { db, DOCS_BUCKET, getViewer, isUuid, roleForStudent } from "@/lib/portal/access";

// Opens a document: checks the viewer may see this student, then redirects to a link that expires in 60 seconds.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  if (!viewer) return NextResponse.redirect(new URL("/portal/login", request.url));
  if (!isUuid(id)) return new Response("Not found", { status: 404 });
  const { data: doc } = await db().from("documents").select("student_id, file_path, file_name").eq("id", id).maybeSingle();
  if (!doc || !(await roleForStudent(viewer, doc.student_id))) return new Response("Not found", { status: 404 });
  const { data, error } = await db().storage.from(DOCS_BUCKET).createSignedUrl(doc.file_path, 60, { download: doc.file_name });
  if (error || !data) return new Response("File unavailable", { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}

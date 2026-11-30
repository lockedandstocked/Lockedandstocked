"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { createUploadUrl, recordDocument } from "@/app/portal/actions";
import { supabaseBrowser } from "@/lib/supabase/browser";

const kinds = [
  ["essay", "Essay"],
  ["transcript", "Transcript / report card"],
  ["assignment", "Assignment work"],
  ["recommendation", "Recommendation letter"],
  ["other", "Other"],
];

export function UploadForm({ studentId, assignments }: { studentId: string; assignments: { id: string; title: string }[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState("essay");
  const [assignmentId, setAssignmentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) return setMsg({ ok: false, text: "Choose a file first." });
    if (file.size > 10 * 1024 * 1024) return setMsg({ ok: false, text: "Files must be under 10 MB." });
    setBusy(true);
    setMsg(null);
    try {
      const { path, token } = await createUploadUrl({ studentId, fileName: file.name, size: file.size });
      const { error } = await supabaseBrowser().storage.from("student-documents").uploadToSignedUrl(path, token, file, {
        contentType: file.type || "application/octet-stream",
      });
      if (error) throw new Error("Upload failed. Check your connection and try again.");
      await recordDocument({ studentId, path, fileName: file.name, size: file.size, kind, assignmentId: assignmentId || undefined });
      if (fileRef.current) fileRef.current.value = "";
      setMsg({ ok: true, text: `Uploaded ${file.name}.` });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={upload} className="space-y-3 border border-line bg-cream p-4">
      <p className="text-sm font-semibold">Upload a document</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <select value={kind} onChange={(e) => setKind(e.target.value)} className="field" aria-label="Document type">
          {kinds.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <select value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)} className="field" aria-label="For assignment">
          <option value="">Not for a specific assignment</option>
          {assignments.map((a) => (
            <option key={a.id} value={a.id}>For: {a.title}</option>
          ))}
        </select>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.rtf,.odt,.pages,.jpg,.jpeg,.png,.heic,.webp"
        className="block w-full text-sm file:mr-3 file:border-0 file:bg-dark file:px-4 file:py-2 file:text-xs file:font-bold file:uppercase file:tracking-[2px] file:text-on-dark"
      />
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy} className="bg-dark px-5 py-2.5 text-xs font-bold uppercase tracking-[2px] text-on-dark hover:bg-black disabled:opacity-60">
          {busy ? "Uploading…" : "Upload"}
        </button>
        <span className="text-xs text-muted">PDF, Word, Pages, text or photos · up to 10 MB · only you, your family, your tutor and staff can see it</span>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-emerald-800" : "text-red-700"}`}>{msg.text}</p>}
    </form>
  );
}

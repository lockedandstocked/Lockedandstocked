import { supabaseAdmin } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";

// CSV download, so the team can still open data in Sheets or Excel when needed.
export async function GET(request: Request) {
  if (!(await getAdminUser())) return new Response("Not authorized", { status: 401 });
  const table = new URL(request.url).searchParams.get("table") === "tutors" ? "tutors" : "students";
  const { data, error } = await supabaseAdmin()!.from(table).select("*").order("created_at", { ascending: false });
  if (error) return new Response(error.message, { status: 500 });

  const rows = data ?? [];
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const esc = (v: unknown) => {
    let s = Array.isArray(v) ? v.join("; ") : v == null ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc((r as Record<string, unknown>)[c])).join(","))].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${table}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

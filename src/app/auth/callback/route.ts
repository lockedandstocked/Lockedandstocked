import { NextResponse, type NextRequest } from "next/server";
import { supabaseAuth } from "@/lib/supabase/server";

// The magic-link email sends staff here; we swap the code for a login session.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const supabase = await supabaseAuth();
  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/admin`);
  }
  return NextResponse.redirect(`${origin}/admin/login?error=link`);
}

import { NextResponse, type NextRequest } from "next/server";
import { supabaseAuth } from "@/lib/supabase/server";

// Email links (staff sign-in, portal email confirmation, password reset) land here;
// we swap the code for a login session and send the person on to ?next (default: staff dashboard).
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "";
  const next = /^\/(portal|admin)(\/[\w-]*)*$/.test(nextParam) ? nextParam : "/admin";
  const supabase = await supabaseAuth();
  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  const fail = next.startsWith("/portal") ? "/portal/login?error=link" : "/admin/login?error=link";
  return NextResponse.redirect(`${origin}${fail}`);
}

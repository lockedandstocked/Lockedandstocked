"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAdminEmail, supabaseAuth } from "@/lib/supabase/server";

export async function sendMagicLink(_prev: { message: string }, fd: FormData) {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const generic = { message: "If that email belongs to a staff member, a sign-in link is on its way." };
  const supabase = await supabaseAuth();
  if (!supabase) return { message: "Supabase isn't connected yet. Add your keys to .env.local." };
  // Only staff emails get a link; everyone else sees the same message so the list can't be guessed.
  if (!isAdminEmail(email)) return generic;

  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback`, shouldCreateUser: true },
  });
  if (error) console.error("Magic link failed", error);
  return generic;
}

export async function signOut() {
  const supabase = await supabaseAuth();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}

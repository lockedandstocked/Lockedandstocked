"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { sendAccountPendingAlert } from "@/lib/email";
import { db } from "@/lib/portal/access";
import { supabaseAuth } from "@/lib/supabase/server";

export type AuthState = { ok?: boolean; message?: string; errors?: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (fd: FormData, k: string, max = 300) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};

async function origin() {
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

export async function signUp(_prev: AuthState, fd: FormData): Promise<AuthState> {
  if (str(fd, "website")) return { ok: true }; // honeypot
  const full_name = str(fd, "full_name", 120);
  const email = str(fd, "email", 200).toLowerCase();
  const password = typeof fd.get("password") === "string" ? (fd.get("password") as string) : "";
  const role = str(fd, "role", 20);
  const errors: Record<string, string> = {};
  if (!full_name) errors.full_name = "Required";
  if (!EMAIL.test(email)) errors.email = "Enter a valid email";
  if (password.length < 8) errors.password = "Use at least 8 characters";
  if (password !== fd.get("confirm")) errors.confirm = "The two passwords don't match";
  if (!["student", "guardian", "tutor"].includes(role)) errors.role = "Choose one";
  if (role === "guardian" && !str(fd, "child_names")) errors.child_names = "Tell us which student(s) you're the parent or guardian of";
  if (role === "student" && fd.get("age_ok") !== "on") errors.age_ok = "The portal is for students 13 and older";
  if (Object.keys(errors).length) return { message: "Please fix the highlighted fields.", errors };

  const details = [
    role === "guardian" ? `Student(s): ${str(fd, "child_names", 300)}` : "",
    str(fd, "school", 200) ? `School: ${str(fd, "school", 200)}` : "",
    str(fd, "note", 500) ? `Note: ${str(fd, "note", 500)}` : "",
  ]
    .filter(Boolean)
    .join(" · ") || null;

  const auth = await supabaseAuth();
  if (!auth) return { message: "Accounts are temporarily unavailable. Please email us." };
  const { data, error } = await auth.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${await origin()}/auth/callback?next=/portal`, data: { full_name } },
  });
  if (error) {
    console.error("Portal sign-up failed", error.message);
    return { message: error.message.includes("rate") ? "Too many attempts. Please wait a few minutes and try again." : error.message };
  }
  // Supabase returns a user with no identities when the email is already registered.
  if (!data.user || data.user.identities?.length === 0) {
    return { message: "An account with this email already exists. Try logging in, or reset your password." };
  }

  const profile = { id: data.user.id, email, full_name, role, details, status: "pending" as const };
  const { error: pErr } = await db().from("profiles").upsert(profile, { onConflict: "id", ignoreDuplicates: true });
  if (pErr) {
    console.error("Profile insert failed", pErr);
    return { message: "Your login was created, but we couldn't finish setting up your profile. Please email us." };
  }
  await sendAccountPendingAlert(profile);

  if (data.session) redirect("/portal");
  return { ok: true, message: "Check your email to confirm your address, then log in. We'll review your account shortly." };
}

export async function signIn(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const email = str(fd, "email", 200).toLowerCase();
  const password = typeof fd.get("password") === "string" ? (fd.get("password") as string) : "";
  if (!email || !password) return { message: "Enter your email and password." };
  const auth = await supabaseAuth();
  if (!auth) return { message: "Log in is temporarily unavailable." };
  const { error } = await auth.auth.signInWithPassword({ email, password });
  if (error) {
    if (/confirm/i.test(error.message)) return { message: "Please confirm your email first. Check your inbox for the link we sent." };
    return { message: "That email and password don't match. Try again or reset your password." };
  }
  const next = str(fd, "next", 200);
  redirect(next.startsWith("/portal") ? next : "/portal");
}

export async function forgotPassword(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const email = str(fd, "email", 200).toLowerCase();
  const auth = await supabaseAuth();
  if (auth && EMAIL.test(email)) {
    const { error } = await auth.auth.resetPasswordForEmail(email, {
      redirectTo: `${await origin()}/auth/callback?next=/portal/reset`,
    });
    if (error) console.error("Password reset email failed", error.message);
  }
  return { ok: true, message: "If an account exists for that email, a reset link is on its way." };
}

export async function resetPassword(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const password = typeof fd.get("password") === "string" ? (fd.get("password") as string) : "";
  if (password.length < 8) return { message: "Use at least 8 characters." };
  if (password !== fd.get("confirm")) return { message: "The two passwords don't match." };
  const auth = await supabaseAuth();
  if (!auth) return { message: "Unavailable right now." };
  const { error } = await auth.auth.updateUser({ password });
  if (error) return { message: "That reset link has expired. Request a new one." };
  redirect("/portal");
}

export async function portalSignOut() {
  const auth = await supabaseAuth();
  await auth?.auth.signOut();
  redirect("/portal/login");
}

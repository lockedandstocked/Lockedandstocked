import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Staff sign-in", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getAdminUser()) redirect("/admin");
  const { error } = await searchParams;
  return (
    <div className="grid min-h-screen bg-surface place-items-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-8">
        <p className="font-logo text-xl">Locked and Stocked</p>
        <h1 className="mt-1 text-sm text-muted">Staff dashboard</h1>
        {error && <p className="mt-4 text-sm text-red-700">That link expired or was already used. Request a new one.</p>}
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

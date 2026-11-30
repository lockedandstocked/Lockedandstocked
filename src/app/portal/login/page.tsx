import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/portal/AuthShell";
import { LoginForm } from "@/components/portal/AuthForms";
import { getViewer } from "@/lib/portal/access";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Portal Log In", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  if (await getViewer()) redirect("/portal");
  const { next, error } = await searchParams;
  return (
    <AuthShell title="Log in" intro="Students, families and tutors: see your pairings, assignments, documents and feedback.">
      <LoginForm next={next} linkError={error === "link"} />
    </AuthShell>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/portal/AuthShell";
import { AgeNotice } from "@/components/AgeNotice";
import { SignupForm } from "@/components/portal/AuthForms";
import { getViewer } from "@/lib/portal/access";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create a Portal Account", robots: { index: false } };

export default async function Signup() {
  if (await getViewer()) redirect("/portal");
  return (
    <AuthShell
      title="Create your account"
      intro="For Locked and Stocked students, parents and tutors. Our team approves each account before it can see any student information."
    >
      <AgeNotice className="mb-6" />
      <SignupForm />
    </AuthShell>
  );
}

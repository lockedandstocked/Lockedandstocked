import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/portal/AuthShell";
import { ResetForm } from "@/components/portal/AuthForms";
import { getViewer } from "@/lib/portal/access";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Choose a New Password", robots: { index: false } };

export default async function Reset() {
  // The reset email signs the person in for this one step.
  if (!(await getViewer())) redirect("/portal/forgot");
  return (
    <AuthShell title="Choose a new password">
      <ResetForm />
    </AuthShell>
  );
}

import type { Metadata } from "next";
import { AuthShell } from "@/components/portal/AuthShell";
import { ForgotForm } from "@/components/portal/AuthForms";

export const metadata: Metadata = { title: "Reset Password", robots: { index: false } };

export default function Forgot() {
  return (
    <AuthShell title="Reset your password" intro="We'll email you a link to choose a new password.">
      <ForgotForm />
    </AuthShell>
  );
}

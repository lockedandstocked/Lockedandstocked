import type { Metadata } from "next";
import { Container, PageTitle } from "@/components/ui";
import { TutorForm } from "@/components/forms/TutorForm";

export const metadata: Metadata = { title: "Sign ups for tutors" };

export default function TutorSignup() {
  return (
    <Container className="max-w-3xl pb-20">
      <PageTitle
        title="Sign ups for tutors"
        intro="Become a tutor or mentor and help a student reach their next milestone. Takes about 3 minutes."
      />
      <TutorForm />
    </Container>
  );
}

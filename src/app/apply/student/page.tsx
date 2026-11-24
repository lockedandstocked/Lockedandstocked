import type { Metadata } from "next";
import { Container, PageTitle } from "@/components/ui";
import { StudentForm } from "@/components/forms/StudentForm";

export const metadata: Metadata = { title: "Sign ups for students" };

export default async function StudentSignup({ searchParams }: { searchParams: Promise<{ program?: string }> }) {
  const { program } = await searchParams;
  return (
    <Container className="max-w-3xl pb-20">
      <PageTitle
        title="Sign ups for students"
        intro="Free tutoring, mentorship, summer programming and boarding school support. Takes about 3 minutes."
      />
      <StudentForm program={program} />
    </Container>
  );
}

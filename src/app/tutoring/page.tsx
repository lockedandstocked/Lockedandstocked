import type { Metadata } from "next";
import { ArrowButton, Container, PageTitle, Placeholder } from "@/components/ui";

export const metadata: Metadata = { title: "Tutoring & Mentorship" };

export default function Tutoring() {
  return (
    <Container className="max-w-[1000px] space-y-8 pb-20">
      <PageTitle title="Tutoring & Mentorship" />
      <Placeholder>Paste the text from your current Tutoring &amp; Mentorship page here.</Placeholder>
      <div className="flex flex-col items-center justify-center gap-3 pt-4 sm:flex-row">
        <ArrowButton href="/apply/student?program=tutoring">Sign ups for students</ArrowButton>
        <ArrowButton href="/apply/tutor">Sign ups for tutors</ArrowButton>
      </div>
    </Container>
  );
}

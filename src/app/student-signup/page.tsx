import type { Metadata } from "next";
import { AgeNotice } from "@/components/AgeNotice";
import { Container, Marquee } from "@/components/ui";
import { StudentForm } from "@/components/forms/StudentForm";

export const metadata: Metadata = {
  title: "Student Sign Up",
  description: "Sign up for free tutoring, mentorship, summer programming and boarding school support with Locked and Stocked.",
};

export default async function StudentSignup({ searchParams }: { searchParams: Promise<{ program?: string }> }) {
  const { program } = await searchParams;
  return (
    <>
      <section className="bg-black text-on-dark">
        <Container className="max-w-3xl py-14 text-center sm:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[2px] text-gold">Always free</p>
          <h1 className="mt-3 font-sans text-3xl font-bold sm:text-[40px]">Student Sign Up</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/85">
            Free tutoring, mentorship from students who share your background, summer programming and boarding school
            application support, for students 13 and older. Takes about 3 minutes.
          </p>
        </Container>
      </section>
      <Container className="max-w-3xl py-14">
        <AgeNotice className="mb-8" />
        <StudentForm program={program} />
      </Container>
      <Marquee text="Welcome to Locked and Stocked" tone="dark" star={false} />
    </>
  );
}

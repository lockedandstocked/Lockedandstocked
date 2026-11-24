import type { Metadata } from "next";
import { Container, Marquee } from "@/components/ui";
import { TutorForm } from "@/components/forms/TutorForm";

export const metadata: Metadata = {
  title: "Become a Mentor",
  description: "Become a Locked and Stocked tutor or mentor and help a student reach their next milestone.",
};

export default function BecomeAMentor() {
  return (
    <>
      <section className="bg-black text-on-dark">
        <Container className="max-w-3xl py-14 text-center sm:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[2px] text-gold">Tutors &amp; mentors</p>
          <h1 className="mt-3 font-sans text-3xl font-bold sm:text-[40px]">Become a Mentor</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/85">
            Join 275+ tutors from private and public schools across the Northeast. Every tutor completes a three-week
            interview and verification process, including a background check. Takes about 3 minutes to apply.
          </p>
        </Container>
      </section>
      <Container className="max-w-3xl py-14">
        <TutorForm />
      </Container>
      <Marquee text="Welcome to Locked and Stocked" tone="dark" star={false} />
    </>
  );
}

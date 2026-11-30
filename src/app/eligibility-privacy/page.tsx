import type { Metadata } from "next";
import Link from "next/link";
import { Container, Marquee, PageTitle } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Eligibility & Privacy",
  description: "Who can join Locked and Stocked's online programs (students 13 and older) and how we protect student information.",
};

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-8">
      <h2 className="font-sans text-2xl font-bold">{title}</h2>
      <div className="mt-4 space-y-4 text-[17px] leading-relaxed text-fg/85">{children}</div>
    </section>
  );
}

export default function EligibilityPrivacy() {
  return (
    <>
      <Container className="max-w-3xl space-y-10 pb-20">
        <PageTitle title="Eligibility & Privacy" intro="Who can sign up, and how we keep student information safe." />

        <div className="border-l-4 border-gold bg-cream p-5 text-[17px]">
          <strong>Our online programs are for students 13 and older.</strong> This includes online sign-up, the student
          portal, online tutoring and mentorship, and our boarding school application program.
        </div>

        <Block title="Who can sign up">
          <p>
            Students must be <strong>13 or older</strong> to sign up on this website, create a portal account, or take part
            in online tutoring, mentorship or the boarding school application program. We don&apos;t knowingly collect
            information online from children under 13. If you believe a child under 13 has signed up, email us at{" "}
            <a href={`mailto:${site.email}`} className="underline underline-offset-2">{site.email}</a> and we&apos;ll delete
            their information.
          </p>
          <p>
            Students sign up with their own email address. Adding a parent or guardian is optional but encouraged. When one
            is listed, we copy them on important messages, like a new tutor match.
          </p>
          <p>Tutors and mentors are approved by our team before they&apos;re paired with any student.</p>
        </Block>

        <Block title="What we collect">
          <ul className="list-disc space-y-2 pl-6">
            <li>Sign-up details: student name, email, grade, school, city, interests, and parent or guardian contact if given.</li>
            <li>Portal activity: assignments, feedback, tutoring session notes, and documents students upload (such as transcripts and essays).</li>
            <li>Tutor and mentor applications: contact details, school, subjects and availability.</li>
          </ul>
        </Block>

        <Block title="How we use and protect it">
          <ul className="list-disc space-y-2 pl-6">
            <li>We use this information only to run our free programs: matching students with tutors, supporting their work and contacting them.</li>
            <li>We never sell student information or use it for advertising.</li>
            <li>
              Each student&apos;s portal information and documents can only be seen by that student, their linked parent or
              guardian, their assigned tutor, and Locked and Stocked staff. Every portal account is reviewed and approved by
              our team first.
            </li>
            <li>Uploaded documents are stored privately and open only through short-lived secure links.</li>
            <li>
              When a tutor is introduced to a student, a parent or guardian, or our team if no parent is listed, is copied
              on the introduction. We ask tutors to keep it that way in their messages.
            </li>
          </ul>
        </Block>

        <Block title="Your choices">
          <p>
            You can ask us to update or delete your information at any time. Email{" "}
            <a href={`mailto:${site.email}`} className="underline underline-offset-2">{site.email}</a>. Deleting a
            student&apos;s record also deletes their portal assignments, documents, feedback and session logs.
          </p>
          <p>
            Ready to join? <Link href="/student-signup" className="font-semibold underline underline-offset-2">Student Sign Up</Link>{" "}
            · <Link href="/become-a-mentor" className="font-semibold underline underline-offset-2">Become a Mentor</Link>
          </p>
        </Block>
      </Container>
      <Marquee text="Welcome to Locked and Stocked" tone="dark" star={false} />
    </>
  );
}

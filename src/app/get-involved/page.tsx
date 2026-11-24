import type { Metadata } from "next";
import { ArrowButton, Container, PageTitle } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Get Involved" };

const blocks = [
  {
    title: "Families and schools",
    body: "Connect us with students who want support. Our tutoring and mentorship are always free.",
    href: "/student-signup",
    cta: "Sign ups for students",
  },
  {
    title: "Volunteers",
    body: "Become a tutor or mentor and help a student reach their next milestone.",
    href: "/become-a-mentor",
    cta: "Sign ups for tutors",
  },
  {
    title: "Donors and partners",
    body: "Donate school supplies, laptops or funds, or bring Locked and Stocked to your school or program as we grow from Hartford to New York City to Boston.",
    href: `mailto:${site.email}?subject=Partnering%20with%20Locked%20and%20Stocked`,
    cta: "Email us",
  },
];

export default function GetInvolved() {
  return (
    <Container className="max-w-[1000px] pb-20">
      <PageTitle title="Join us to make a change today!" />
      <div className="divide-y divide-line border-y border-line">
        {blocks.map((b) => (
          <div key={b.title} className="grid items-center gap-5 py-8 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-2xl font-bold">{b.title}</h2>
              <p className="mt-2 text-muted">{b.body}</p>
            </div>
            <ArrowButton href={b.href} className="md:w-[300px]">{b.cta}</ArrowButton>
          </div>
        ))}
      </div>
      <div id="contact" className="scroll-mt-24 pt-14 text-center">
        <h2 className="text-3xl font-bold">Get in touch</h2>
        <p className="mt-3 text-muted">Questions about our programs? We&apos;d love to hear from you.</p>
        <a href={`mailto:${site.email}`} className="mt-4 inline-block break-all font-semibold text-fg underline underline-offset-4 hover:text-gold-ink">
          {site.email}
        </a>
      </div>
    </Container>
  );
}

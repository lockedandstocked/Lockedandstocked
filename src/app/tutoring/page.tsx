import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AgeNotice } from "@/components/AgeNotice";
import { Container, Marquee } from "@/components/ui";

export const metadata: Metadata = { title: "Tutoring & Mentorship" };

const services = [
  {
    photo: "/images/tutoring/students-served.jpg",
    alt: "Locked and Stocked students at an assembly",
    title: "400+ Students Served",
    body: [
      "Since 2024, Locked and Stocked has tutored 400+ students across the Northeast in grades 5–12, covering math from Pre-Algebra to Pre-Calculus, plus American History, Writing and Economics.",
      "Our goal: give every student the skills and confidence to thrive in school and beyond.",
    ],
  },
  {
    photo: "/images/tutoring/tutors-involved.jpg",
    alt: "A tutor working with a student at a computer",
    title: "275+ Tutors Involved",
    body: [
      "Our tutors come from private and public schools across the Northeast. Every tutor completes a three-week interview and verification process, including a background check, and keeps a GPA of 3.5 or higher. We have tutors who speak English, Spanish, Portuguese and Tagalog.",
    ],
  },
  {
    photo: "/images/tutoring/commitment.jpg",
    alt: "A student studying on a laptop",
    title: "Commitment",
    body: [
      "We pair students with tutors who share their background, language, hometown or academic interests, so students see themselves in their mentors. When students see someone like them succeeding, they start to believe they can too.",
    ],
  },
];

function WideButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex min-h-[46px] w-full items-stretch bg-white text-fg transition hover:bg-surface-2">
      <span className="flex flex-1 items-center justify-center px-4 py-2 text-xs font-bold uppercase tracking-[2px]">{children}</span>
      <span className="m-1 grid w-10 shrink-0 place-items-center bg-dark text-on-dark">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </Link>
  );
}

export default function Tutoring() {
  return (
    <>
      <section className="bg-gold">
        <Container className="max-w-[1060px] py-12 sm:py-14">
          <h1 className="text-center text-3xl sm:text-[38px]">Tutoring Services</h1>
          <div className="mt-9 grid gap-10 md:grid-cols-3">
            {services.map((s) => (
              <div key={s.title} className="text-center">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image src={s.photo} alt={s.alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover grayscale" />
                </div>
                <h2 className="mt-7 font-sans text-xl font-bold">{s.title}</h2>
                <div className="mt-5 space-y-5 text-[15px] leading-relaxed">
                  {s.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-black text-on-dark">
        <Container className="max-w-[720px] py-12 text-center sm:py-14">
          <p className="text-2xl sm:text-3xl">Become a part of our family today.</p>
          <div className="mt-8 space-y-3">
            <WideButton href="/student-signup?program=tutoring">Become a member</WideButton>
            <WideButton href="/become-a-mentor">Become a tutor</WideButton>
          </div>
          <AgeNotice tone="dark" className="mt-8 text-left" />
        </Container>
      </section>

      <Marquee text="Welcome to Locked and Stocked" tone="dark" star={false} />
    </>
  );
}

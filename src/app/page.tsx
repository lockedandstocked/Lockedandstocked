import Image from "next/image";
import { ArrowButton, Container, Marquee, OutlineButton, Photo } from "@/components/ui";
import { partners, site, stats } from "@/lib/site";

export default function Home() {
  return (
    <>
      {/* Logo hero, same as the original site */}
      <section className="bg-page">
        <div className="mx-auto max-w-[1000px] px-4 pb-8 pt-10 sm:pt-16">
          <Image
            src="/images/logo-hero.png"
            alt="Locked and Stocked: Empowering Scholars"
            width={1188}
            height={670}
            priority
            className="h-auto w-full"
          />
        </div>
      </section>

      {/* Sign-up buttons */}
      <section className="bg-page pb-10">
        <div className="mx-auto flex max-w-[720px] flex-col gap-3 px-4">
          <ArrowButton href="/student-signup">Sign ups for students</ArrowButton>
          <ArrowButton href="/become-a-mentor">Sign ups for tutors</ArrowButton>
        </div>
      </section>

      <Marquee text="The future is yours" star={false} />

      {/* Black intro + stats */}
      <section className="bg-black text-on-dark">
        <Container className="py-16 sm:py-20">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <Photo file="home-students.jpg" alt="Locked and Stocked scholars together in a classroom" grayscale className="aspect-[4/3]" />
            <div>
              <h2 className="text-3xl sm:text-[38px]">Unlocking potential. Stocking the future.</h2>
              <p className="mt-5 text-lg text-white/85">
                Free tutoring, mentorship and resources that turn students from underrepresented communities into
                tomorrow&apos;s leaders.
              </p>
              <ArrowButton href={`mailto:${site.contactEmail}`} tone="light" className="mt-7">
                Get in touch
              </ArrowButton>
            </div>
          </div>

          <div className="mt-16 grid gap-10 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.value}>
                <p className="font-heading text-[32px] font-medium">{s.value}</p>
                <p className="mt-2 text-white/85">{s.label}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Recognition */}
      <section className="bg-page">
        <Container className="py-16 text-center sm:py-20">
          <h2 className="mx-auto max-w-4xl font-sans text-3xl font-bold leading-tight sm:text-4xl">
            Recognized by Westchester County Executive Ken Jenkins for our impact in New York
          </h2>
        </Container>
      </section>

      {/* Who we work with + Why Locked and Stocked */}
      <section className="bg-black text-on-dark">
        <Container className="max-w-[1000px] py-16 sm:py-20">
          <p className="text-[11px] font-bold uppercase tracking-[2px]">Who we work with</p>
          <h2 className="mt-3 font-sans text-3xl font-bold leading-tight">
            Trusted by 15+ schools and youth organizations across Hartford and New York City.
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {partners.map((p) => (
              <li key={p} className="grid min-h-16 place-items-center rounded-lg bg-white px-3 py-3 text-center text-sm font-semibold leading-snug text-fg">
                {p}
              </li>
            ))}
          </ul>

          <h2 className="mb-10 mt-24 text-center text-3xl sm:text-[38px]">Why Locked and Stocked?</h2>
          <div className="space-y-8 text-[17px] leading-relaxed text-white/90">
            <div>
              <h3 className="mb-3 font-sans text-lg font-bold">Our Mission</h3>
              <p>
                Locked and Stocked keeps students from underrepresented communities locked in on their goals and
                stocked with the tutoring, mentorship, resources and opportunities they need at every step, from
                middle school to college and into their careers.
              </p>
            </div>
            <div>
              <h3 className="mb-3 font-sans text-lg font-bold">Our Vision</h3>
              <p>
                A world where every student, whatever their zip code, has a mentor who looks like them, the tools to
                succeed, and a path to lead, and then comes back to lift up the next generation in the communities
                that raised them.
              </p>
            </div>
            <div>
              <h3 className="mb-3 font-sans text-lg font-bold">How can you help?</h3>
              <ul className="space-y-1">
                <li>Families and schools: connect us with students who want support. Our tutoring and mentorship are always free.</li>
                <li>Volunteers: become a tutor or mentor and help a student reach their next milestone.</li>
                <li>
                  Donors and partners: donate school supplies, laptops or funds, or bring Locked and Stocked to your
                  school or program as we grow from Hartford to New York City to Boston.
                </li>
              </ul>
            </div>
            <div className="pt-2">
              <OutlineButton href="/get-involved">Get involved</OutlineButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

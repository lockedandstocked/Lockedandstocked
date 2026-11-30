import type { Metadata } from "next";
import { AgeNotice } from "@/components/AgeNotice";
import { ArrowButton, Container, Marquee, Photo } from "@/components/ui";

export const metadata: Metadata = { title: "Boarding School" };

export default function BoardingSchool() {
  return (
    <>
      <section className="bg-black text-on-dark">
        <Container className="max-w-[1100px] py-14 text-center sm:py-16">
          <h1 className="mx-auto max-w-4xl font-sans text-3xl font-bold leading-tight sm:text-[40px]">
            From Hartford and the Bronx to the nation&apos;s top prep schools
          </h1>
          <h2 className="mt-14 font-sans text-3xl font-bold sm:text-4xl">Locked and Stocked Changes Lives</h2>
          <p className="mx-auto mt-4 max-w-2xl text-white/85">
            Hear the power of mentorship through Shane Johnson &apos;29, a proud member of the 2024 Locked Cohort,
            currently attending Cheshire Academy this fall
          </p>
          <div className="relative mx-auto mt-8 aspect-video w-full max-w-4xl">
            <iframe
              src="https://www.youtube-nocookie.com/embed/Nn8ybbx3FsU?rel=0"
              title="Locked and Stocked Changes Lives: Shane Johnson"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="absolute inset-0 h-full w-full"
            />
          </div>

          <h2 className="mt-20 font-sans text-2xl font-bold sm:text-3xl">Locked and Stocked Prep School Program | 2023–Present</h2>
          <div className="mx-auto mt-8 max-w-5xl space-y-5 text-white/90">
            <p>
              Our boarding school cohort began in 2023 with five students I personally mentored through the
              application process. By 2024 it had grown to 14 students, every one of whom earned a spot at a top
              boarding school. Through our partnerships, our 2025 and 2026 cohorts grew to 26 students.
            </p>
            <p>
              Today, 40+ Locked and Stocked scholars attend schools including The Hotchkiss School, Choate Rosemary
              Hall, Phillips Academy Andover, Phillips Exeter Academy, The Taft School, Westminster School, Suffield
              Academy, Avon Old Farms, Pomfret School, The Masters School, Renbrook School, St. Mark&apos;s School,
              Xavier High School, Cheshire Academy, East Catholic High School and Church Farm School.
            </p>
          </div>
          <AgeNotice tone="dark" className="mx-auto mt-10 max-w-3xl text-left" />
          <ArrowButton href="/student-signup?program=boarding" tone="light" className="mt-8">
            Join the next cohort
          </ArrowButton>
        </Container>
      </section>

      <section className="bg-page">
        <Container className="max-w-[1100px] py-14 sm:py-16">
          <div className="grid gap-10 md:grid-cols-[1fr_340px]">
            <div className="space-y-5 text-fg/90">
              <h3 className="font-sans text-xl font-bold">Luca Webb - Hotchkiss &apos;28</h3>
              <p>
                &quot;During my first year at Hotchkiss, I received the amazing opportunity to go to Arizona and explore
                the Grand Canyon through the STRIVE program. Hiking through the canyon and training in the high
                altitudes of Flagstaff really pushed me and showed me how incredible nature can be. I also got to meet
                people from the local community and learn about the environment in a way I never had before.
              </p>
              <p>
                None of this would&apos;ve happened without attending Hotchkiss, and I am grateful that I have been able
                to thrive academically through Locked and Stocked mentorship. I&apos;m super grateful for everything the
                program has done and for experiences like this that I&apos;ll never forget.
              </p>
              <p>
                This winter, I plan to create my own innovative business through Locked and Stocked Mentorship, as I
                hope to one day create my own initiative to change the world as well.&quot;
              </p>
            </div>
            <Photo file="luca-webb.jpg" alt="Luca Webb at the Grand Canyon" className="aspect-[4/5] md:self-start" />
          </div>
        </Container>
      </section>

      <Marquee text="Welcome to Locked and Stocked" tone="dark" star={false} />
    </>
  );
}

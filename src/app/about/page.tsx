import type { Metadata } from "next";
import { Container, PageTitle, Photo } from "@/components/ui";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <Container className="pb-20">
      <PageTitle title="Our backstory" />
      <div className="grid gap-12 md:grid-cols-[1fr_340px]">
        <div className="space-y-6 text-[17px] leading-relaxed text-muted">
          <h2 className="text-2xl font-bold text-fg">Locked and Stocked: From a Dream to a Movement</h2>
          <p>
            Marcus McGregor Jr. grew up between the Bronx and Hartford, where he saw firsthand how education could
            change a young person&apos;s future, and how unevenly that opportunity was shared. His acceptance to The
            Hotchkiss School opened his eyes to what was possible. It also showed him how many talented, deserving
            students never get the same chance.
          </p>
          <p>
            That realization led Marcus to found Locked and Stocked as a sophomore at Hotchkiss. He wanted students
            from underrepresented backgrounds to see themselves in spaces they once thought were out of reach. What
            began with Marcus helping a few younger students with schoolwork and boarding school applications grew
            into something much bigger: a community of mentors and learners committed to lifting each other up.
          </p>
          <p>
            Locked and Stocked is more than a tutoring program. It&apos;s a bridge, pairing students with mentors who
            share their stories, language, culture and dreams. The goal is not just to help students get into great
            schools, but to help them believe they belong there. Now a Presidential Scholar at Trinity College, Marcus
            is leading Locked and Stocked&apos;s growth from Hartford to New York City and Boston, driven by the same
            belief that started it all: with the right support, representation and encouragement, every student can
            unlock their full potential.
          </p>
        </div>
        <Photo
          file="about.jpg"
          alt="Marcus McGregor Jr. holding a Certificate of Achievement beside Westchester County Executive Ken Jenkins."
          caption="Marcus McGregor Jr., Founder and CEO of Locked and Stocked, receives a Certificate of Achievement from Westchester County Executive Ken Jenkins, recognizing Locked and Stocked’s impact on students in New York."
          grayscale
          className="aspect-[3/4] md:self-start"
        />
      </div>
    </Container>
  );
}

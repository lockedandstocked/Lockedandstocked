import type { Metadata } from "next";
import { Gallery } from "@/components/Gallery";
import { Container, Marquee } from "@/components/ui";
import { site, summerPhotos } from "@/lib/site";

export const metadata: Metadata = { title: "Summer Program" };

export default function SummerProgram() {
  return (
    <>
      <section className="bg-black text-on-dark">
        <Container className="max-w-[1100px] py-14 sm:py-16">
          <h1 className="mb-8 text-center font-sans text-3xl font-bold sm:text-4xl">Most Ambitious to Date: 2026 Summer Program Overview</h1>
          <Gallery photos={summerPhotos.y2026} label="2026 Summer Program at Avon Old Farms" />
          <h2 className="mb-6 mt-16 text-center text-3xl sm:text-[38px]">Locked and Stocked @ Avon Old Farms 2026</h2>
          <div className="mx-auto max-w-4xl space-y-5 text-center text-white/90">
            <p>
              This July, Locked and Stocked ran a four-week summer program in partnership with Covenant Preparatory
              School and Avon Old Farms School. Every weekday from 8 AM to 2 PM, more than 40 middle school scholars
              were bussed from Covenant Prep to Avon Old Farms to sharpen their reading, writing and math skills, and
              to get a real sneak peek at boarding school life.
            </p>
            <p>
              With support from 12+ community volunteers and mentors, scholars learned the basics of financial
              literacy from professionals at Conning, and heard directly from admissions representatives at Avon Old
              Farms, Loomis Chaffee, Millbrook, Westminster and Suffield Academy on how to stand out in interviews and
              applications. Our Boarding School Application Program prepares underrepresented middle school students
              for every step of that process.
              <br />
              Interested in Summer 2027? Email us at{" "}
              <a href={`mailto:${site.email}`} className="font-semibold underline underline-offset-2">{site.email}</a>.
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-page">
        <Container className="max-w-[1100px] py-14 sm:py-16">
          <h2 className="mb-8 text-center text-3xl sm:text-[38px]">Locked and Stocked: Summer 2025</h2>
          <Gallery photos={summerPhotos.y2025} label="Summer 2025 in New York" />
          <h3 className="mt-14 font-sans text-2xl font-bold">2025 Summer Program Overview (New York)</h3>
          <p className="mt-4 text-fg/85">
            In July 2025, 52 scholars, mostly youth of color from the Bronx and Westchester County, traveled by train
            and car to Mercy University for a four-week, student-led summer program. Guided by 9 high school mentors
            with adult supervision from Ms. Brianna at Mercy, scholars built businesses to serve their communities and
            competed in a pitch competition for cash prizes. They also researched the health benefits of cultural
            foods, ending the program with a community potluck of homemade dishes.
          </p>
        </Container>
      </section>

      <section className="bg-gold">
        <Container className="max-w-[1100px] py-14 sm:py-16">
          <h2 className="mb-8 text-center text-3xl sm:text-[38px]">Locked and Stocked: Summer 2024 (New York)</h2>
          <Gallery photos={summerPhotos.y2024} label="Summer 2024 in New York" />
        </Container>
      </section>

      <Marquee text="Welcome to Locked and Stocked" tone="dark" star={false} />
    </>
  );
}

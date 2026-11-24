import type { Metadata } from "next";
import Image from "next/image";
import { Container, Marquee } from "@/components/ui";
import { founder, trustees } from "@/lib/site";

export const metadata: Metadata = { title: "Executive Board" };

export default function Team() {
  return (
    <>
      <section className="bg-page">
        <Container className="max-w-[1100px] py-14 sm:py-16">
          <h1 className="text-center text-3xl sm:text-[40px]">{founder.title}</h1>
          <div className="mt-12 grid items-center gap-10 md:grid-cols-2">
            <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-full">
              <Image src={`/images/${founder.photo}`} alt={founder.name} fill sizes="420px" className="object-cover" priority />
            </div>
            <div className="text-center md:text-left">
              <h2 className="font-sans text-3xl font-bold">{founder.name}</h2>
              <p className="mt-4 text-xl">
                Personal email:{" "}
                <a href={`mailto:${founder.email}`} className="underline underline-offset-2 hover:text-gold-ink">{founder.email}</a>
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-gold">
        <Container className="max-w-[1100px] py-14 sm:py-16">
          <h2 className="text-center text-3xl sm:text-[40px]">Board of Trustees</h2>
          <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {trustees.map((t) => (
              <div key={t.name} className="text-center">
                <div className="relative mx-auto aspect-square w-[214px] overflow-hidden rounded-full bg-white/40">
                  <Image src={`/images/${t.photo}`} alt={t.name} fill sizes="214px" className="object-cover object-top" />
                </div>
                <p className="mt-6 font-sans text-xl font-bold">{t.name}</p>
                <p className="mt-5 font-bold">{t.role}</p>
                {t.lines.map((l) => (
                  <p key={l}>{l}</p>
                ))}
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Marquee text="Welcome to Locked and Stocked" tone="dark" star={false} />
    </>
  );
}

import type { Metadata } from "next";
import { alleArtikel } from "@/lib/ratgeber";
import { ArtikelKarte } from "@/components/ArtikelKarte";
import { CtaBand } from "@/components/CtaBand";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";

export const metadata: Metadata = {
  title: "Ratgeber: Software, Apps und Digitalisierung für KMU",
  description:
    "Praxiswissen für Schweizer KMU: individuelle Software oder Standardlösung, Kosten einer App, klickbare Mockups und mehr – verständlich erklärt.",
  alternates: { canonical: "/ratgeber" },
};

export default function RatgeberSeite() {
  const artikel = alleArtikel();
  const [erster, ...rest] = artikel;
  return (
    <>
      <section className="on-dark bg-navy text-white">
        <div className="container-x py-16 md:py-24">
          <Reveal>
            <p className="eyebrow">Ratgeber</p>
            <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold leading-[1.05] md:text-6xl">
              Digitalisierung, <span className="accent-serif text-gradient">verständlich</span> erklärt.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-mist">
              Praxiswissen für Schweizer KMU: Was sich lohnt, was es kostet und wie Sie Fehlinvestitionen vermeiden.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-x py-16 md:py-20">
        {artikel.length === 0 ? (
          <p className="text-ink">Bald finden Sie hier die ersten Artikel.</p>
        ) : (
          <>
            <Reveal>
              <ArtikelKarte a={erster} gross />
            </Reveal>
            {rest.length > 0 && (
              <Stagger className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                  <StaggerItem key={a.slug}>
                    <ArtikelKarte a={a} />
                  </StaggerItem>
                ))}
              </Stagger>
            )}
          </>
        )}
      </section>

      <CtaBand />
    </>
  );
}

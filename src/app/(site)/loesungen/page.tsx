import type { Metadata } from "next";
import { LoesungenGrid } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Lösungen: Portale, Apps, CRM und KI",
  description: "Kundenportale, Offertwesen, CRM, Terminbuchung, Apps, KI-Automatisierung, Dashboards und Schnittstellen – individuell entwickelt für Schweizer KMU.",
  alternates: { canonical: "/loesungen" },
};

export default function LoesungenSeite() {
  return (
    <>
      <section className="on-dark bg-navy text-white">
        <div className="container-x py-16 md:py-20">
          <p className="eyebrow">Lösungen</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold md:text-5xl">Bausteine, die wir für Sie kombinieren.</h1>
          <p className="mt-5 max-w-2xl text-lg text-mist">
            Jedes Projekt ist individuell – die Bausteine sind erprobt. Das macht uns schnell und Ihre Lösung verlässlich.
          </p>
        </div>
      </section>
      <div className="container-x py-16">
        <LoesungenGrid />
      </div>
      <CtaBand />
    </>
  );
}

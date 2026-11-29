import type { Metadata } from "next";
import { BRANCHEN } from "@/lib/branchen";
import { BranchenGrid } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Software für jede Branche",
  description: `Individuelle Software, Apps und KI-Lösungen für ${BRANCHEN.length} KMU-Branchen in der Schweiz – von Bau und Handwerk bis Gesundheit, Treuhand und Gemeinden.`,
  alternates: { canonical: "/branchen" },
};

export default function BranchenSeite() {
  return (
    <>
      <section className="on-dark bg-navy text-white">
        <div className="container-x py-16 md:py-20">
          <p className="eyebrow">Branchen</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold md:text-5xl">Software für jede Branche – gebaut für Ihren Betrieb.</h1>
          <p className="mt-5 max-w-2xl text-lg text-mist">
            {BRANCHEN.length} Branchen, ein Prinzip: Wir verstehen zuerst Ihren Ablauf und bauen dann genau das, was Ihnen Zeit spart.
            Ihre Branche fehlt? Fragen Sie trotzdem an – die Methode bleibt dieselbe.
          </p>
        </div>
      </section>
      <div className="container-x py-16">
        <BranchenGrid gruppiert />
      </div>
      <CtaBand />
    </>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { BRANCHEN } from "@/lib/branchen";
import { LOESUNGEN } from "@/lib/loesungen";
import { Konfigurator } from "./Konfigurator";

export const metadata: Metadata = {
  title: "Lösung finden & Mockup anfragen",
  description: "Branche wählen, Bedarf anklicken, Mockup zum Fixpreis anfragen. In drei Minuten zu Ihrer individuellen Softwarelösung.",
  alternates: { canonical: "/loesung-finden" },
};

export default function LoesungFinden() {
  return (
    <>
      <section className="on-dark bg-navy text-white">
        <div className="container-x py-14">
          <p className="eyebrow">Lösung finden</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold md:text-5xl">In drei Schritten zu Ihrem Mockup.</h1>
          <p className="mt-4 max-w-2xl text-lg text-mist">
            Keine Verpflichtung: Wir melden uns innert eines Arbeitstags, klären Fragen und offerieren das Mockup zum Fixpreis.
          </p>
        </div>
      </section>
      <div className="container-x py-12">
        <Suspense>
          <Konfigurator
            branchen={BRANCHEN.map((b) => ({ slug: b.slug, name: b.name, icon: b.icon, loesungen: b.loesungen }))}
            loesungen={LOESUNGEN.map((l) => ({ slug: l.slug, name: l.name, icon: l.icon, kurz: l.kurz }))}
          />
        </Suspense>
      </div>
    </>
  );
}

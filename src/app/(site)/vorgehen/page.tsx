import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Abschnitt, Ablauf, Faq, FAQ, Liefermodell } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Vorgehen & Liefermodell",
  description: "Ein Ansprechpartner in der Schweiz, saubere Business-Analyse, Umsetzung mit geprüften Entwicklungspartnern in Europa, Betrieb und Kennzahlen aus einer Hand.",
  alternates: { canonical: "/vorgehen" },
};

const QUALITAET = [
  "Anforderungen schriftlich, mit Ihnen abgenommen",
  "Kurze Iterationen mit Demo alle zwei Wochen",
  "Code-Review und Tests vor jeder Lieferung",
  "Abnahme durch uns, bevor Sie testen",
  "Dokumentation und Übergabe des Quellcodes",
  "Hosting in der Schweiz oder EU, revDSG-konform",
];

export default function VorgehenSeite() {
  return (
    <>
      <section className="on-dark bg-navy text-white">
        <div className="container-x py-16 md:py-20">
          <p className="eyebrow">Vorgehen &amp; Liefermodell</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold md:text-5xl">Ein Ansprechpartner. Klare Verantwortung.</h1>
          <p className="mt-5 max-w-2xl text-lg text-mist">
            Sie sprechen mit uns – von der ersten Idee bis zum Betrieb. Wir übersetzen Ihr Geschäft in saubere Anforderungen,
            führen die Entwicklung und stehen für das Ergebnis ein.
          </p>
        </div>
      </section>

      <Abschnitt eyebrow="Sechs Schritte" titel="So entsteht Ihre Lösung">
        <Ablauf />
      </Abschnitt>

      <Abschnitt
        dunkel
        eyebrow="Wer macht was"
        titel="Schweizer Führung, europäische Umsetzung"
        text="Die teuerste Fehlerquelle in Softwareprojekten sind unklare Anforderungen – nicht die Programmierung. Darum liegt die Analyse, die Architektur und die Qualität bei uns in der Schweiz. Die Umsetzung erfolgt durch feste Partnerteams in Europa, die nach unserer Spezifikation arbeiten."
      >
        <Liefermodell />
      </Abschnitt>

      <Abschnitt eyebrow="Qualität" titel="Woran Sie gute Arbeit erkennen">
        <ul className="grid gap-3 md:grid-cols-2">
          {QUALITAET.map((q) => (
            <li key={q} className="card flex gap-3 p-5 text-lg">
              <Check className="mt-1 h-5 w-5 shrink-0 text-teal" aria-hidden="true" /> {q}
            </li>
          ))}
        </ul>
      </Abschnitt>

      <Abschnitt eyebrow="Häufige Fragen" titel="Zum Vorgehen">
        <Faq eintraege={FAQ.slice(1)} />
      </Abschnitt>

      <CtaBand />
    </>
  );
}

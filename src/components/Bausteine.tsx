import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BRANCHEN, GRUPPEN } from "@/lib/branchen";
import { LOESUNGEN, type Loesung } from "@/lib/loesungen";
import { Icon } from "./Icon";
import { JsonLd } from "./JsonLd";

export function BranchenGrid({ gruppiert = false }: { gruppiert?: boolean }) {
  if (!gruppiert) {
    return (
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {BRANCHEN.map((b) => (
          <li key={b.slug}>
            <Link href={`/branchen/${b.slug}`} className="card group flex h-full items-center gap-3 p-4 transition hover:border-cyan hover:shadow-md">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-cyan-soft text-teal">
                <Icon name={b.icon} className="h-5 w-5" />
              </span>
              <span className="font-semibold leading-tight">{b.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="space-y-12">
      {GRUPPEN.map((g) => (
        <div key={g}>
          <h2 className="font-display mb-4 text-2xl font-bold">{g}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRANCHEN.filter((b) => b.gruppe === g).map((b) => (
              <li key={b.slug}>
                <Link href={`/branchen/${b.slug}`} className="card group flex h-full flex-col gap-3 p-6 transition hover:border-cyan hover:shadow-md">
                  <span className="grid h-11 w-11 place-items-center rounded-lg bg-cyan-soft text-teal">
                    <Icon name={b.icon} className="h-6 w-6" />
                  </span>
                  <span className="font-display text-xl font-bold">{b.name}</span>
                  <span className="text-ink">{b.kurz}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-teal">
                    Lösungen ansehen <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function LoesungKarte({ l }: { l: Loesung }) {
  return (
    <Link href={`/loesungen/${l.slug}`} className="card group flex h-full flex-col gap-3 p-6 transition hover:border-cyan hover:shadow-md">
      <span className="grid h-11 w-11 place-items-center rounded-lg bg-navy text-cyan">
        <Icon name={l.icon} className="h-6 w-6" />
      </span>
      <span className="font-display text-lg font-bold">{l.name}</span>
      <span className="text-ink">{l.kurz}</span>
    </Link>
  );
}

export function LoesungenGrid({ slugs }: { slugs?: string[] }) {
  const liste = slugs ? LOESUNGEN.filter((l) => slugs.includes(l.slug)) : LOESUNGEN;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {liste.map((l) => (
        <li key={l.slug}><LoesungKarte l={l} /></li>
      ))}
    </ul>
  );
}

export const SCHRITTE = [
  { titel: "Bedarf wählen", text: "Branche und Wunsch auf der Webseite anklicken – drei Minuten." },
  { titel: "Mockup zum Fixpreis", text: "Ein klickbarer Prototyp zeigt, wie Ihre Lösung aussieht." },
  { titel: "Analyse vor Ort", text: "Requirements Engineering und Business-Analyse mit Ihrem Team in der Schweiz." },
  { titel: "Umsetzung", text: "Unsere Entwicklungspartner bauen iterativ, wir führen und prüfen jede Lieferung." },
  { titel: "Einführung & Betrieb", text: "Schulung, Go-live, Support und Service Management aus einer Hand." },
  { titel: "Messen & verbessern", text: "Kennzahlen zeigen die Wirkung und den nächsten sinnvollen Schritt." },
];

export function Ablauf({ dunkel = false }: { dunkel?: boolean }) {
  return (
    <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {SCHRITTE.map((s, i) => (
        <li key={s.titel} className={`rounded-2xl border-t-4 p-6 ${i < 2 ? "border-cyan" : "border-mist"} ${dunkel ? "bg-navy-2" : "bg-white"}`}>
          <p className={`font-display text-4xl font-bold ${dunkel ? "text-cyan" : "text-teal"}`}>{i + 1}</p>
          <h3 className={`font-display mt-2 text-xl font-bold ${dunkel ? "text-white" : ""}`}>{s.titel}</h3>
          <p className={`mt-2 ${dunkel ? "text-mist" : "text-ink"}`}>{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

export function Liefermodell() {
  const spalten = [
    { titel: "Sie", unter: "Ihr KMU", punkte: ["Ein Ansprechpartner für alles", "Deutsch, vor Ort, erreichbar", "Klare Offerte, klare Termine"] },
    { titel: "IT-PRESENTS", unter: "Schweiz · Ihr SPOC", punkte: ["Business-Analyse & Anforderungen", "Architektur & Projektleitung", "Qualitätssicherung & Abnahme", "Betrieb & Service Management"], kern: true },
    { titel: "Entwicklungspartner", unter: "Geprüfte Teams in Europa", punkte: ["Umsetzung nach unserer Spezifikation", "Feste Teams, bekannte Köpfe", "Code-Reviews und Tests durch uns"] },
  ];
  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1.2fr_auto_1fr]">
      {spalten.map((s, i) => (
        <div key={s.titel} className="contents">
          <div className={`rounded-2xl p-6 ${s.kern ? "bg-cyan text-navy" : "bg-navy-2 text-white"}`}>
            <p className="font-display text-2xl font-bold">{s.titel}</p>
            <p className={`text-sm font-semibold ${s.kern ? "text-navy/70" : "text-cyan"}`}>{s.unter}</p>
            <ul className="mt-4 space-y-2">
              {s.punkte.map((p) => (
                <li key={p} className="flex gap-2">
                  <Check className={`mt-0.5 h-5 w-5 shrink-0 ${s.kern ? "text-navy" : "text-cyan"}`} aria-hidden="true" />
                  <span className={s.kern ? "" : "text-mist"}>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          {i < spalten.length - 1 && (
            <div className="hidden items-center justify-center text-cyan lg:flex" aria-hidden="true">
              <span className="text-3xl">⇄</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export const FAQ = [
  {
    f: "Für welche Branchen entwickeln Sie?",
    a: "Für praktisch jede KMU-Branche: Bau, Immobilien, Handwerk, Industrie, Handel, Gastronomie, Gesundheit, Treuhand, Recht, Logistik, Bildung, Vereine, Gemeinden und mehr. Entscheidend ist nicht die Branche, sondern ein sauber verstandener Ablauf – dafür sorgt die Business-Analyse.",
  },
  {
    f: "Was kostet ein Mockup?",
    a: "Das Mockup hat einen Fixpreis ab CHF [___]. Erteilen Sie danach den Projektauftrag, rechnen wir es vollständig an.",
  },
  {
    f: "Wer entwickelt die Software?",
    a: "Analyse, Architektur, Projektleitung, Qualitätssicherung und Abnahme liegen bei uns in der Schweiz. Die Programmierung übernehmen geprüfte Entwicklungspartner in Europa, zum Beispiel in Polen. So erhalten Sie Schweizer Ansprechpartner und Qualität zu fairen Kosten.",
  },
  {
    f: "Wo liegen meine Daten?",
    a: "Wir wählen Hosting in der Schweiz oder der EU, schliessen eine Vertraulichkeitsvereinbarung ab und halten das Schweizer Datenschutzgesetz (revDSG) ein. Partner erhalten nur Zugriff auf das, was sie für die Umsetzung brauchen.",
  },
  {
    f: "Gehört mir die Software?",
    a: "Ja. Der Quellcode und die Rechte daran gehen nach Bezahlung an Sie über. Sie sind nicht an uns gebunden – bleiben aber gerne für Betrieb und Weiterentwicklung.",
  },
  {
    f: "Wie lange dauert ein Projekt?",
    a: "Das Mockup steht in wenigen Arbeitstagen. Eine erste nutzbare Version (MVP) ist je nach Umfang nach einigen Wochen im Einsatz, danach entwickeln wir in kurzen Iterationen weiter.",
  },
];

export function Faq({ eintraege = FAQ }: { eintraege?: { f: string; a: string }[] }) {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: eintraege.map((e) => ({ "@type": "Question", name: e.f, acceptedAnswer: { "@type": "Answer", text: e.a } })),
        }}
      />
      <div className="divide-y divide-line rounded-2xl border border-line bg-white">
        {eintraege.map((e) => (
          <details key={e.f} className="group p-6">
            <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
              {e.f}
              <span className="text-teal transition group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="mt-3 text-ink">{e.a}</p>
          </details>
        ))}
      </div>
    </>
  );
}

export function Abschnitt({
  eyebrow, titel, text, children, dunkel = false, id,
}: { eyebrow?: string; titel: string; text?: string; children?: React.ReactNode; dunkel?: boolean; id?: string }) {
  return (
    <section id={id} className={dunkel ? "on-dark bg-navy text-white" : ""}>
      <div className="container-x py-16 md:py-20">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="font-display mt-2 max-w-3xl text-3xl font-bold md:text-4xl">{titel}</h2>
        {text && <p className={`mt-4 max-w-3xl text-lg ${dunkel ? "text-mist" : "text-ink"}`}>{text}</p>}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BRANCHEN, GRUPPEN } from "@/lib/branchen";
import { LOESUNGEN, type Loesung } from "@/lib/loesungen";
import { Icon } from "./Icon";
import { JsonLd } from "./JsonLd";
import { Reveal, ScrollLinie, Stagger, StaggerItem } from "./motion";

export function BranchenGrid({ gruppiert = false }: { gruppiert?: boolean }) {
  if (!gruppiert) {
    return (
      <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {BRANCHEN.map((b) => (
          <StaggerItem key={b.slug}>
            <Link href={`/branchen/${b.slug}`} className="card spotlight group flex h-full items-center gap-3 rounded-2xl p-4 transition duration-300 hover:-translate-y-1 hover:border-teal/40 hover:shadow-xl hover:shadow-navy/5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-soft text-teal transition group-hover:bg-navy group-hover:text-cyan">
                <Icon name={b.icon} className="h-5 w-5" />
              </span>
              <span className="font-semibold leading-tight">{b.name}</span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    );
  }
  return (
    <div className="space-y-12">
      {GRUPPEN.map((g) => (
        <div key={g}>
          <h2 className="font-display mb-4 text-2xl font-bold">{g}</h2>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BRANCHEN.filter((b) => b.gruppe === g).map((b) => (
              <StaggerItem key={b.slug}>
                <Link href={`/branchen/${b.slug}`} className="card spotlight group flex h-full flex-col gap-3 p-6 transition duration-300 hover:-translate-y-1 hover:border-teal/40 hover:shadow-xl hover:shadow-navy/5">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-soft text-teal transition group-hover:bg-navy group-hover:text-cyan">
                    <Icon name={b.icon} className="h-6 w-6" />
                  </span>
                  <span className="font-display text-xl font-bold">{b.name}</span>
                  <span className="text-ink">{b.kurz}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-teal">
                    Lösungen ansehen <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      ))}
    </div>
  );
}

export function LoesungKarte({ l }: { l: Loesung }) {
  return (
    <Link href={`/loesungen/${l.slug}`} className="card spotlight group flex h-full flex-col gap-3 p-6 transition duration-300 hover:-translate-y-1 hover:border-teal/40 hover:shadow-xl hover:shadow-navy/5">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-cyan transition group-hover:scale-110 group-hover:rotate-[-4deg]">
        <Icon name={l.icon} className="h-6 w-6" />
      </span>
      <span className="font-display text-xl font-bold">{l.name}</span>
      <span className="text-ink">{l.kurz}</span>
      <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-teal">
        Mehr erfahren <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}

export function LoesungenGrid({ slugs }: { slugs?: string[] }) {
  const liste = slugs ? LOESUNGEN.filter((l) => slugs.includes(l.slug)) : LOESUNGEN;
  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {liste.map((l) => (
        <StaggerItem key={l.slug}><LoesungKarte l={l} /></StaggerItem>
      ))}
    </Stagger>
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
    <div className="relative">
      <ScrollLinie className="absolute bottom-6 left-[1.6rem] top-6 w-[3px] md:left-1/2 md:-translate-x-1/2" />
      <ol className="relative space-y-6 md:space-y-10">
        {SCHRITTE.map((s, i) => (
          <li key={s.titel} className={`relative flex items-start gap-5 md:w-1/2 ${i % 2 ? "md:ml-auto md:pl-14" : "md:flex-row-reverse md:pr-14 md:text-right"}`}>
            <span
              className={`font-display relative z-10 grid h-[3.25rem] w-[3.25rem] shrink-0 place-items-center rounded-2xl text-xl font-bold shadow-lg md:absolute md:top-2 ${
                i % 2 ? "md:-left-[1.625rem]" : "md:-right-[1.625rem]"
              } ${i < 2 ? "bg-cyan text-navy shadow-cyan/30" : dunkel ? "bg-navy-3 text-white" : "bg-navy text-white"}`}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <Reveal className={`card spotlight flex-1 p-6 ${dunkel ? "!border-white/10 !bg-navy-2" : ""}`} y={20}>
              <h3 className={`font-display text-xl font-bold ${dunkel ? "text-white" : ""}`}>{s.titel}</h3>
              <p className={`mt-2 ${dunkel ? "text-mist" : "text-ink"}`}>{s.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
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
          <Reveal
            delay={i * 0.12}
            className={`spotlight rounded-3xl p-7 ${
              s.kern
                ? "bg-gradient-to-br from-cyan to-[#7ff0dc] text-navy shadow-2xl shadow-cyan/20 lg:-my-4 lg:py-11"
                : "glass text-white"
            }`}
          >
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
          </Reveal>
          {i < spalten.length - 1 && (
            <div className="hidden w-10 items-center justify-center lg:flex" aria-hidden="true">
              <span className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                <span className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-cyan to-transparent animate-flow" />
              </span>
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
      <div className="space-y-3">
        {eintraege.map((e) => (
          <details key={e.f} className="card group p-6 transition open:shadow-xl open:shadow-navy/5 hover:border-teal/40">
            <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
              {e.f}
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-xl text-teal transition duration-300 group-open:rotate-45 group-open:bg-navy group-open:text-cyan" aria-hidden="true">+</span>
            </summary>
            <p className="mt-3 max-w-3xl text-ink">{e.a}</p>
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
      <div className="container-x py-20 md:py-28">
        <Reveal>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="font-display mt-3 max-w-3xl text-4xl font-bold leading-[1.05] md:text-5xl">{titel}</h2>
          {text && <p className={`mt-5 max-w-3xl text-lg ${dunkel ? "text-mist" : "text-ink"}`}>{text}</p>}
        </Reveal>
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}

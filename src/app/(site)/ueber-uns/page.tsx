import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { Abschnitt } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { LinkedInIcon } from "@/components/Icon";

export const metadata: Metadata = {
  title: "Über uns",
  description: "Dario Cataldo: über 13 Jahre IT bei UBS, KPMG, Credit Suisse, Microsoft und Alpiq, Bauleitung und Digitalisierung, heute Entwickler eigener KI-gestützter SaaS-Plattformen.",
  alternates: { canonical: "/ueber-uns" },
};

const STATIONEN = [
  { zeit: "2013–2018", titel: "Konzern-IT", text: "Microsoft, Credit Suisse, Ingram Micro, Alpiq: Software-Asset-Management, Unix-Systemtechnik, IT-Produkte, Application Management." },
  { zeit: "2019–2022", titel: "Service & Vendor Management", text: "UBS und KPMG: IT-Services und Produkte steuern, SLAs und KPIs, Lieferanten, Verträge und Budgets." },
  { zeit: "2022–2026", titel: "Bau & Digitalisierung", text: "Bauleitung und Digitalisierung im Immobilienbereich: Projekte, Ausschreibungen, Kosten und digitale Abläufe." },
  { zeit: "seit 2026", titel: "Business Software & KI", text: "Einführung von Unternehmenssoftware beim Kunden und Gründer von Bau-XaaS: eigene SaaS-Plattformen mit KI, CRM und Zahlungen." },
];

export default function UeberUns() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: SITE.inhaber,
          jobTitle: "Gründer, Business-Analyst und Software-Entwickler",
          worksFor: { "@type": "Organization", name: SITE.name, url: SITE.url },
          sameAs: [SITE.social.linkedin].filter(Boolean),
        }}
      />
      <section className="on-dark bg-navy text-white">
        <div className="container-x py-16 md:py-20">
          <p className="eyebrow">Über uns</p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold md:text-5xl">Zwischen Business und Technik zu Hause.</h1>
          <p className="mt-5 max-w-2xl text-lg text-mist">
            IT-PRESENTS wurde von {SITE.inhaber} gegründet, mit einer einfachen Überzeugung: KMU verdienen Software, die so gut
            zu ihrem Betrieb passt wie die eines Konzerns – ohne Konzernbudget.
          </p>
          {SITE.social.linkedin && (
            <a href={SITE.social.linkedin} target="_blank" rel="noopener" className="btn btn-ghost mt-8 text-white">
              <LinkedInIcon className="h-5 w-5" /> LinkedIn-Profil
            </a>
          )}
        </div>
      </section>

      <Abschnitt eyebrow="Werdegang" titel="Über 13 Jahre Erfahrung">
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STATIONEN.map((s, i) => (
            <li key={s.zeit} className={`rounded-2xl p-6 ${i === STATIONEN.length - 1 ? "bg-navy text-white" : "card"}`}>
              <p className={`font-display text-sm font-bold tracking-widest ${i === STATIONEN.length - 1 ? "text-cyan" : "text-teal"}`}>{s.zeit}</p>
              <h2 className="font-display mt-2 text-xl font-bold">{s.titel}</h2>
              <p className={`mt-2 ${i === STATIONEN.length - 1 ? "text-mist" : "text-ink"}`}>{s.text}</p>
            </li>
          ))}
        </ol>
      </Abschnitt>

      <Abschnitt eyebrow="Methoden" titel="Was wir in jedes Projekt mitbringen">
        <ul className="flex flex-wrap gap-3">
          {["Requirements Engineering", "Business-Analyse", "Prozessoptimierung", "IT-Service-Management", "Change- & Release-Management", "Projektleitung", "Vendor-Management", "Agentic KI-Entwicklung", "Next.js · Supabase · Vercel", "React Native · Expo", "Stripe · TWINT", "Workshops & Schulung"].map((m) => (
            <li key={m} className="card px-4 py-2 font-semibold">{m}</li>
          ))}
        </ul>
      </Abschnitt>

      <CtaBand titel="Lernen wir uns kennen." text="Erzählen Sie uns, wo es in Ihrem Betrieb hakt. Das erste Gespräch ist kostenlos." />
    </>
  );
}

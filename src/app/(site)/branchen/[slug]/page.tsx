import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, Lightbulb } from "lucide-react";
import { BRANCHEN, findeBranche } from "@/lib/branchen";
import { SITE } from "@/lib/site";
import { Abschnitt, Ablauf, LoesungenGrid } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return BRANCHEN.map((b) => ({ slug: b.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = findeBranche(slug);
  if (!b) return {};
  const titel = `Software für ${b.name} – individuell entwickelt`;
  const text = `Individuelle Software, Apps und KI-Lösungen für ${b.name} in der Schweiz: ${b.ideen.map((i) => i.titel).join(", ")}. Mockup zum Fixpreis.`;
  return {
    title: titel,
    description: text,
    keywords: b.stichworte,
    alternates: { canonical: `/branchen/${b.slug}` },
    openGraph: { title: titel, description: text, url: `/branchen/${b.slug}` },
  };
}

export default async function BrancheSeite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = findeBranche(slug);
  if (!b) notFound();
  const weitere = BRANCHEN.filter((x) => x.gruppe === b.gruppe && x.slug !== b.slug);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: `Softwareentwicklung für ${b.name}`,
          serviceType: "Individuelle Softwareentwicklung",
          provider: { "@type": "ProfessionalService", name: SITE.name, url: SITE.url },
          areaServed: { "@type": "Country", name: "Schweiz" },
          audience: { "@type": "BusinessAudience", name: b.kurz },
          url: `${SITE.url}/branchen/${b.slug}`,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Branchen", item: `${SITE.url}/branchen` },
            { "@type": "ListItem", position: 2, name: b.name, item: `${SITE.url}/branchen/${b.slug}` },
          ],
        }}
      />

      <section className="on-dark bg-navy text-white">
        <div className="container-x py-16 md:py-20">
          <nav aria-label="Brotkrumen" className="text-sm text-mist">
            <Link href="/branchen" className="hover:text-white">Branchen</Link> / <span className="text-white">{b.name}</span>
          </nav>
          <div className="mt-6 flex items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-cyan text-navy">
              <Icon name={b.icon} className="h-8 w-8" />
            </span>
            <p className="eyebrow">{b.gruppe}</p>
          </div>
          <h1 className="font-display mt-4 max-w-3xl text-4xl font-bold md:text-5xl">Software für {b.name}</h1>
          <p className="mt-5 max-w-2xl text-lg text-mist">
            {b.kurz} Wir entwickeln Lösungen, die zu Ihrem Ablauf passen – mit einem Ansprechpartner in der Schweiz.
          </p>
          <Link href={`/loesung-finden?branche=${b.slug}`} className="btn btn-primary mt-8 text-lg">
            Mockup für {b.name} anfragen <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Abschnitt eyebrow="Kennen Sie das?" titel={`Typische Hürden in ${b.name}`}>
        <ul className="grid gap-4 md:grid-cols-3">
          {b.herausforderungen.map((h) => (
            <li key={h} className="card flex gap-3 p-6">
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-teal" aria-hidden="true" />
              <span className="text-lg">{h}</span>
            </li>
          ))}
        </ul>
      </Abschnitt>

      <section className="bg-white">
        <div className="container-x py-16 md:py-20">
          <p className="eyebrow">Ideen für Ihr Mockup</p>
          <h2 className="font-display mt-2 text-3xl font-bold md:text-4xl">Das könnten wir für Sie bauen</h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {b.ideen.map((i) => (
              <li key={i.titel} className="rounded-2xl bg-paper p-6">
                <Lightbulb className="h-7 w-7 text-teal" aria-hidden="true" />
                <h3 className="font-display mt-3 text-xl font-bold">{i.titel}</h3>
                <p className="mt-2 text-ink">{i.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Abschnitt eyebrow="Passende Lösungen" titel={`Bausteine für ${b.name}`}>
        <LoesungenGrid slugs={b.loesungen} />
      </Abschnitt>

      <Abschnitt dunkel eyebrow="Vorgehen" titel="Vom Mockup zum laufenden System">
        <Ablauf dunkel />
      </Abschnitt>

      {weitere.length > 0 && (
        <div className="container-x py-12">
          <p className="eyebrow">Verwandte Branchen</p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {weitere.map((w) => (
              <li key={w.slug}>
                <Link href={`/branchen/${w.slug}`} className="card inline-block px-4 py-2 font-semibold hover:border-cyan">{w.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <CtaBand titel={`Ihre Lösung für ${b.name} – zuerst als Mockup.`} href={`/loesung-finden?branche=${b.slug}`} />
    </>
  );
}

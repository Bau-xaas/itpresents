import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { LOESUNGEN, findeLoesung } from "@/lib/loesungen";
import { BRANCHEN } from "@/lib/branchen";
import { SITE } from "@/lib/site";
import { Abschnitt } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return LOESUNGEN.map((l) => ({ slug: l.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const l = findeLoesung(slug);
  if (!l) return {};
  return {
    title: `${l.name} für KMU`,
    description: `${l.kurz} Individuell entwickelt für Schweizer KMU, Mockup zum Fixpreis.`,
    alternates: { canonical: `/loesungen/${l.slug}` },
  };
}

export default async function LoesungSeite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = findeLoesung(slug);
  if (!l) notFound();
  const branchen = BRANCHEN.filter((b) => b.loesungen.includes(l.slug));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: l.name,
          description: l.kurz,
          provider: { "@type": "ProfessionalService", name: SITE.name, url: SITE.url },
          areaServed: { "@type": "Country", name: "Schweiz" },
          url: `${SITE.url}/loesungen/${l.slug}`,
        }}
      />
      <section className="on-dark bg-navy text-white">
        <div className="container-x py-16 md:py-20">
          <nav aria-label="Brotkrumen" className="text-sm text-mist">
            <Link href="/loesungen" className="hover:text-white">Lösungen</Link> / <span className="text-white">{l.name}</span>
          </nav>
          <span className="mt-6 grid h-14 w-14 place-items-center rounded-2xl bg-cyan text-navy">
            <Icon name={l.icon} className="h-8 w-8" />
          </span>
          <h1 className="font-display mt-4 max-w-3xl text-4xl font-bold md:text-5xl">{l.name}</h1>
          <p className="mt-5 max-w-2xl text-lg text-mist">{l.kurz}</p>
          <Link href={`/loesung-finden?loesung=${l.slug}`} className="btn btn-primary mt-8 text-lg">
            Mockup anfragen <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Abschnitt eyebrow="Ihr Nutzen" titel="Was sich für Sie ändert">
        <div className="grid gap-8 md:grid-cols-2">
          <ul className="space-y-3">
            {l.nutzen.map((n) => (
              <li key={n} className="flex gap-3 text-lg">
                <Check className="mt-1 h-5 w-5 shrink-0 text-teal" aria-hidden="true" /> {n}
              </li>
            ))}
          </ul>
          <div className="card p-6">
            <p className="font-display text-xl font-bold">Typische Bausteine</p>
            <ul className="mt-3 space-y-2 text-ink">
              {l.bausteine.map((b) => (
                <li key={b} className="flex gap-2"><span className="text-teal">—</span> {b}</li>
              ))}
            </ul>
          </div>
        </div>
      </Abschnitt>

      {branchen.length > 0 && (
        <Abschnitt eyebrow="Im Einsatz in" titel="Branchen, für die wir das bauen">
          <ul className="flex flex-wrap gap-3">
            {branchen.map((b) => (
              <li key={b.slug}>
                <Link href={`/branchen/${b.slug}`} className="card inline-flex items-center gap-2 px-4 py-2 font-semibold hover:border-cyan">
                  <Icon name={b.icon} className="h-4 w-4 text-teal" /> {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </Abschnitt>
      )}

      <CtaBand href={`/loesung-finden?loesung=${l.slug}`} />
    </>
  );
}

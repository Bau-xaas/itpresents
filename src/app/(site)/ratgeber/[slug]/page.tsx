import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock } from "lucide-react";
import { alleArtikel, datumLesbar, findeArtikel, renderArtikel } from "@/lib/ratgeber";
import { findeBranche } from "@/lib/branchen";
import { SITE } from "@/lib/site";
import { LoesungenGrid } from "@/components/Bausteine";
import { ArtikelKarte } from "@/components/ArtikelKarte";
import { CtaBand } from "@/components/CtaBand";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { LogoMark } from "@/components/Logo";
import { Reveal } from "@/components/motion";

export function generateStaticParams() {
  return alleArtikel().map((a) => ({ slug: a.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = findeArtikel(slug);
  if (!a) return {};
  return {
    title: a.titel,
    description: a.beschreibung,
    alternates: { canonical: `/ratgeber/${a.slug}` },
    openGraph: { type: "article", title: a.titel, description: a.beschreibung, publishedTime: a.datum, modifiedTime: a.aktualisiert ?? a.datum },
  };
}

export default async function ArtikelSeite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = findeArtikel(slug);
  if (!a) notFound();
  const { html, ueberschriften } = renderArtikel(a.inhalt);
  const branchen = a.branchen.map(findeBranche).filter((b) => b !== undefined);
  const weitere = alleArtikel().filter((x) => x.slug !== a.slug).slice(0, 3);
  const url = `${SITE.url}/ratgeber/${a.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.titel,
          description: a.beschreibung,
          datePublished: a.datum,
          dateModified: a.aktualisiert ?? a.datum,
          author: { "@type": "Person", name: SITE.inhaber },
          publisher: { "@type": "Organization", name: SITE.name, logo: { "@type": "ImageObject", url: `${SITE.url}/logo.svg` } },
          mainEntityOfPage: url,
          inLanguage: "de-CH",
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ratgeber", item: `${SITE.url}/ratgeber` },
            { "@type": "ListItem", position: 2, name: a.titel, item: url },
          ],
        }}
      />

      <section className="on-dark bg-navy text-white">
        <div className="container-x py-16 md:py-20">
          <Reveal>
            <nav aria-label="Brotkrumen" className="text-sm text-mist">
              <Link href="/ratgeber" className="hover:text-white">Ratgeber</Link> / <span className="text-white">{a.kategorie}</span>
            </nav>
            <h1 className="font-display mt-6 max-w-4xl text-4xl font-bold leading-[1.05] md:text-6xl">{a.titel}</h1>
            <p className="mt-5 max-w-2xl text-lg text-mist">{a.beschreibung}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-mist">
              <span className="flex items-center gap-2 text-white">
                <LogoMark className="h-6 w-6" /> {SITE.inhaber}
              </span>
              <time dateTime={a.datum}>{datumLesbar(a.datum)}</time>
              {a.aktualisiert && <span>aktualisiert {datumLesbar(a.aktualisiert)}</span>}
              <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden="true" /> {a.lesezeit} Min. Lesezeit</span>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="container-x grid gap-12 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article className="artikel max-w-[46rem]" dangerouslySetInnerHTML={{ __html: html }} />

        <aside className="lg:sticky lg:top-24 lg:self-start">
          {ueberschriften.length > 1 && (
            <nav aria-label="Inhalt" className="card p-5">
              <p className="eyebrow">Inhalt</p>
              <ol className="mt-3 space-y-2 text-sm">
                {ueberschriften.map((u) => (
                  <li key={u.id}>
                    <a href={`#${u.id}`} className="text-ink transition hover:text-teal">{u.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="spotlight mt-4 overflow-hidden rounded-3xl bg-navy p-6 text-white">
            <p className="font-display text-xl font-bold">Ihre Lösung als Mockup sehen</p>
            <p className="mt-2 text-sm text-mist">Klickbarer Prototyp zum Fixpreis – bevor Sie investieren.</p>
            <Link href="/loesung-finden" className="btn btn-primary mt-5 w-full justify-center text-sm">
              Mockup anfragen <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>

      {(a.loesungen.length > 0 || branchen.length > 0) && (
        <section className="border-t border-line bg-white">
          <div className="container-x py-16">
            {a.loesungen.length > 0 && (
              <>
                <p className="eyebrow">Passende Lösungen</p>
                <div className="mt-6"><LoesungenGrid slugs={a.loesungen} /></div>
              </>
            )}
            {branchen.length > 0 && (
              <div className={a.loesungen.length > 0 ? "mt-12" : ""}>
                <p className="eyebrow">Für diese Branchen</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {branchen.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/branchen/${b.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold transition hover:border-teal hover:text-teal">
                        <Icon name={b.icon} className="h-4 w-4 text-teal" /> {b.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {weitere.length > 0 && (
        <section className="container-x py-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold">Weiterlesen</h2>
            <Link href="/ratgeber" className="font-semibold text-teal">Alle Artikel →</Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {weitere.map((x) => <ArtikelKarte key={x.slug} a={x} />)}
          </div>
        </section>
      )}

      <CtaBand />
    </>
  );
}

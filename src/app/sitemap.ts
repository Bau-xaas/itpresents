import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { BRANCHEN } from "@/lib/branchen";
import { LOESUNGEN } from "@/lib/loesungen";
import { alleArtikel } from "@/lib/ratgeber";

export default function sitemap(): MetadataRoute.Sitemap {
  const jetzt = new Date();
  const seite = (pfad: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE.url}${pfad}`,
    lastModified: jetzt,
    changeFrequency: "monthly",
    priority,
  });
  return [
    seite("/", 1),
    seite("/branchen", 0.9),
    seite("/loesungen", 0.9),
    seite("/apps", 0.9),
    seite("/loesung-finden", 0.9),
    seite("/vorgehen", 0.7),
    seite("/ueber-uns", 0.6),
    seite("/ratgeber", 0.8),
    ...alleArtikel().map((a) => ({ url: `${SITE.url}/ratgeber/${a.slug}`, lastModified: new Date(a.aktualisiert ?? a.datum), changeFrequency: "yearly" as const, priority: 0.7 })),
    ...BRANCHEN.map((b) => seite(`/branchen/${b.slug}`, 0.8)),
    ...LOESUNGEN.map((l) => seite(`/loesungen/${l.slug}`, 0.7)),
    seite("/datenschutz", 0.2),
  ];
}

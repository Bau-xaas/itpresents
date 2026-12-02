import { SITE } from "@/lib/site";
import { BRANCHEN } from "@/lib/branchen";
import { LOESUNGEN } from "@/lib/loesungen";
import { alleArtikel } from "@/lib/ratgeber";

export const dynamic = "force-static";

export function GET() {
  const text = `# ${SITE.name}

> ${SITE.beschreibung}

Modell: Ein Ansprechpartner (SPOC) in der Schweiz übernimmt Business-Analyse, Requirements Engineering, Architektur, Projektleitung, Qualitätssicherung und Betrieb. Die Programmierung erfolgt durch geprüfte Entwicklungspartner in Europa. Einstieg mit einem klickbaren Mockup zum Fixpreis.

## Branchen
${BRANCHEN.map((b) => `- [Software für ${b.name}](${SITE.url}/branchen/${b.slug}): ${b.kurz}`).join("\n")}

## Lösungen
${LOESUNGEN.map((l) => `- [${l.name}](${SITE.url}/loesungen/${l.slug}): ${l.kurz}`).join("\n")}

## Ratgeber
${alleArtikel().map((a) => `- [${a.titel}](${SITE.url}/ratgeber/${a.slug}): ${a.beschreibung}`).join("\n")}

## Weitere Seiten
- [App-Entwicklung iOS & Android, Veröffentlichung im App Store und Google Play](${SITE.url}/apps)
- [Vorgehen & Liefermodell](${SITE.url}/vorgehen)
- [Über uns](${SITE.url}/ueber-uns)
- [Mockup anfragen](${SITE.url}/loesung-finden)
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";

/*
  Ratgeber-Artikel: eine Markdown-Datei pro Artikel in content/ratgeber/<slug>.md
  Kopfdaten (Frontmatter) siehe content/ratgeber/README.md
*/

const ORDNER = path.join(process.cwd(), "content", "ratgeber");

export type Artikel = {
  slug: string;
  titel: string;
  beschreibung: string;
  datum: string; // JJJJ-MM-TT
  aktualisiert?: string;
  kategorie: string;
  branchen: string[];
  loesungen: string[];
  entwurf: boolean;
  lesezeit: number; // Minuten
  inhalt: string; // Markdown
};

export type Ueberschrift = { id: string; text: string };

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function lies(datei: string): Artikel {
  const roh = fs.readFileSync(path.join(ORDNER, datei), "utf8");
  const { data, content } = matter(roh);
  const pflicht = ["titel", "beschreibung", "datum", "kategorie"] as const;
  for (const f of pflicht) {
    if (!data[f]) throw new Error(`Ratgeber ${datei}: Feld "${f}" fehlt im Kopf`);
  }
  const woerter = content.split(/\s+/).filter(Boolean).length;
  const datum = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
  return {
    slug: datei.replace(/\.md$/, ""),
    titel: String(data.titel),
    beschreibung: String(data.beschreibung),
    datum: datum(data.datum),
    aktualisiert: data.aktualisiert ? datum(data.aktualisiert) : undefined,
    kategorie: String(data.kategorie),
    branchen: Array.isArray(data.branchen) ? data.branchen.map(String) : [],
    loesungen: Array.isArray(data.loesungen) ? data.loesungen.map(String) : [],
    entwurf: data.entwurf === true,
    lesezeit: Math.max(1, Math.round(woerter / 200)),
    inhalt: content,
  };
}

/** Alle veröffentlichten Artikel, neueste zuerst. Entwürfe nur lokal (npm run dev). */
export function alleArtikel(): Artikel[] {
  if (!fs.existsSync(ORDNER)) return [];
  const zeigeEntwuerfe = process.env.NODE_ENV === "development";
  return fs
    .readdirSync(ORDNER)
    .filter((d) => d.endsWith(".md") && d !== "README.md")
    .map(lies)
    .filter((a) => zeigeEntwuerfe || !a.entwurf)
    .sort((a, b) => b.datum.localeCompare(a.datum));
}

export function findeArtikel(slug: string) {
  return alleArtikel().find((a) => a.slug === slug);
}

/** Markdown → HTML. Zwischentitel (##) erhalten Anker für das Inhaltsverzeichnis. */
export function renderArtikel(md: string): { html: string; ueberschriften: Ueberschrift[] } {
  const ueberschriften: Ueberschrift[] = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const rein = text.replace(/<[^>]+>/g, "");
        const id = slugify(rein);
        if (depth === 2) ueberschriften.push({ id, text: rein });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const extern = /^https?:\/\//.test(href);
        const t = title ? ` title="${title}"` : "";
        return extern
          ? `<a href="${href}"${t} target="_blank" rel="noopener">${text}</a>`
          : `<a href="${href}"${t}>${text}</a>`;
      },
    },
  });
  const html = marked.parse(md, { async: false }) as string;
  return { html, ueberschriften };
}

export function datumLesbar(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("de-CH", { day: "numeric", month: "long", year: "numeric" });
}

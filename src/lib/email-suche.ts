import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { extrahiereEmails, kontaktSeiten, ordneEmails } from "@/lib/email-finder";

// Ruft die Webseite einer CRM-Firma und bis zu drei Kontakt-/Impressum-
// Seiten ab und liest die E-Mail-Adressen heraus (Logik in lib/email-finder.ts).
// Nur Admin-Aufrufe; jede Seite hat ein Zeitlimit und eine Groessengrenze.

const ZEITLIMIT_MS = 6000;
const MAX_BYTES = 1_500_000;
const MAX_WEITERLEITUNGEN = 3;
const USER_AGENT = "Mozilla/5.0 (compatible; IT-PRESENTS-CRM/1.0)";

// Private, lokale und reservierte Adressen (IPv4 und IPv6).
export function istPrivateIp(ip: string): boolean {
  const v4 = ip.replace(/^::ffff:/i, "");
  const m = v4.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    );
  }
  const h = ip.toLowerCase();
  return h === "::" || h === "::1" || /^f[cd]/.test(h) || /^fe[89ab]/.test(h);
}

// Keine Abrufe ins eigene Netz: Hostname pruefen und jede aufgeloeste
// Adresse. Bei Weiterleitungen wird jede Station neu geprueft (holeHtml).
async function istOeffentlich(url: URL): Promise<boolean> {
  if (!/^https?:$/.test(url.protocol)) return false;
  const h = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || h.endsWith(".localhost")) return false;
  if (isIP(h)) return !istPrivateIp(h);
  if (!h.includes(".")) return false;
  try {
    const adressen = await lookup(h, { all: true });
    return adressen.length > 0 && adressen.every((a) => !istPrivateIp(a.address));
  } catch {
    return false;
  }
}

async function holeHtml(url: string): Promise<{ html: string; url: string } | null> {
  let ziel: URL;
  try {
    ziel = new URL(url);
  } catch {
    return null;
  }
  const abbruch = new AbortController();
  const timer = setTimeout(() => abbruch.abort(), ZEITLIMIT_MS);
  try {
    let res: Response | null = null;
    for (let i = 0; i <= MAX_WEITERLEITUNGEN; i++) {
      if (!(await istOeffentlich(ziel))) return null;
      res = await fetch(ziel, {
        headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml" },
        redirect: "manual",
        signal: abbruch.signal,
        cache: "no-store",
      });
      const weiter = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
      if (!weiter) break;
      await res.body?.cancel().catch(() => {});
      ziel = new URL(weiter, ziel);
      res = null;
    }
    if (!res || !res.ok || !res.body) return null;
    const typ = res.headers.get("content-type") ?? "";
    if (typ && !/html|xml|text\/plain/i.test(typ)) return null;
    // Nur die ersten MAX_BYTES lesen.
    const reader = res.body.getReader();
    const teile: Uint8Array[] = [];
    let laenge = 0;
    while (laenge < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      teile.push(value);
      laenge += value.length;
    }
    await reader.cancel().catch(() => {});
    const html = new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(teile));
    return { html, url: ziel.toString() };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type EmailSuchErgebnis =
  | { ok: true; emails: string[]; seiten: number }
  | { ok: false; fehler: string };

export async function sucheEmailsAufWebseite(website: string): Promise<EmailSuchErgebnis> {
  const url = /^https?:\/\//i.test(website) ? website : `https://${website}`;
  const start = await holeHtml(url);
  if (!start) return { ok: false, fehler: "Webseite nicht erreichbar" };

  const emails = new Set(extrahiereEmails(start.html));
  let unterseiten = kontaktSeiten(start.html, start.url, 3);
  // Keine Links erkennbar (z.B. Menue per JavaScript): die ueblichen Pfade
  // direkt versuchen, aber nur, wenn die Startseite noch nichts lieferte.
  if (unterseiten.length === 0 && emails.size === 0) {
    unterseiten = ["/kontakt", "/impressum", "/contact"].map((p) => new URL(p, start.url).toString());
  }
  const weitere = await Promise.all(unterseiten.map((u) => holeHtml(u)));
  let seiten = 1;
  for (const w of weitere) {
    if (!w) continue;
    seiten++;
    for (const e of extrahiereEmails(w.html)) emails.add(e);
  }
  return { ok: true, emails: ordneEmails([...emails], start.url), seiten };
}

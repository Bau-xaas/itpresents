// E-Mail-Adressen aus Firmen-Webseiten lesen (Nutzer 2026-11-10: „dass da
// noch die E-Mail-Adressen daraus generiert werden“ fuer automatische
// Kampagnen aus dem CRM). Reine Logik ohne Netzwerk -- damit testbar; das
// Abrufen steht in lib/email-suche.ts. Es werden nur Adressen uebernommen,
// die tatsaechlich auf der Seite stehen, nie geratene wie info@<domain>.

const EMAIL = /[a-z0-9][a-z0-9._%+-]{0,63}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}/gi;

// Typische Fehltreffer: Bilddateien (logo@2x.png), Platzhalter, Dienste von
// Baukasten-Anbietern, Adressen, auf die niemand antwortet.
const DATEIENDUNG = /\.(png|jpe?g|gif|svg|webp|avif|css|js|ico|pdf)$/i;
const FREMDE_DOMAINS = /(^|\.)(example\.(com|org|ch)|domain\.(com|ch)|email\.com|yourdomain\.com|sentry\.io|sentry-next\.wixpress\.com|wixpress\.com|wix\.com|godaddy\.com|jimdo\.com)$/i;
const UNBRAUCHBAR = /^(no-?reply|do-?not-?reply|mailer-daemon|postmaster|webmaster|hostmaster|abuse|datenschutz|privacy|dsb|dpo)$/i;

// Allgemeine Postfaecher der Firma (fuer die Funktion „Sekretariat / Empfang“).
const ALLGEMEIN = /^(info|kontakt|contact|office|mail|hallo|hello|hi|empfang|sekretariat|admin|administration|buero|bureau|team|anfrage|anfragen|verkauf|immobilien|architektur|bau)$/i;

function entitaetenAufloesen(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&commat;/gi, "@")
    .replace(/&period;/gi, ".")
    .replace(/&amp;/gi, "&");
}

// „name [at] firma [punkt] ch“ und Varianten -- nur in Klammern, damit
// gewoehnliche Woerter wie „at“ im Fliesstext nicht zu @ werden.
function verschleierungAufloesen(text: string): string {
  return text
    .replace(/\s*[[({]\s*(?:at|ät|@)\s*[\])}]\s*/gi, "@")
    .replace(/\s*[[({]\s*(?:dot|punkt|\.)\s*[\])}]\s*/gi, ".");
}

// Cloudflare „Email Address Obfuscation“: data-cfemail="<hex>", erstes Byte
// ist der Schluessel, der Rest XOR damit.
export function cloudflareEntschluesseln(hex: string): string | null {
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length < 4 || hex.length % 2 !== 0) return null;
  const key = parseInt(hex.slice(0, 2), 16);
  let out = "";
  for (let i = 2; i < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return out;
}

export function istBrauchbareEmail(email: string): boolean {
  const [lokal, domain] = email.toLowerCase().split("@");
  if (!lokal || !domain) return false;
  if (DATEIENDUNG.test(email)) return false;
  if (FREMDE_DOMAINS.test(domain)) return false;
  if (UNBRAUCHBAR.test(lokal)) return false;
  // Hash-artige Kennungen (z.B. 3f2a9c…@sentry) sind keine Postfaecher.
  if (/^[0-9a-f]{16,}$/.test(lokal)) return false;
  return true;
}

export function extrahiereEmails(html: string): string[] {
  const gefunden = new Set<string>();
  const nimm = (roh: string) => {
    const e = roh.trim().replace(/^mailto:/i, "").split("?")[0].replace(/[.,;:]+$/, "").toLowerCase();
    if (istBrauchbareEmail(e)) gefunden.add(e);
  };

  for (const m of html.matchAll(/data-cfemail="([0-9a-f]+)"/gi)) {
    const e = cloudflareEntschluesseln(m[1]);
    if (e) nimm(e);
  }
  // /cdn-cgi/l/email-protection#<hex>
  for (const m of html.matchAll(/email-protection#([0-9a-f]+)/gi)) {
    const e = cloudflareEntschluesseln(m[1]);
    if (e) nimm(e);
  }

  const text = entitaetenAufloesen(html).replace(/%40/g, "@");
  for (const m of text.matchAll(/mailto:([^"'\s>]+)/gi)) {
    for (const e of m[1].match(EMAIL) ?? []) nimm(e);
  }
  const ohneTags = verschleierungAufloesen(text.replace(/<[^<>]{0,2000}>/g, " "));
  for (const e of ohneTags.match(EMAIL) ?? []) nimm(e);

  return [...gefunden];
}

function ohneWww(host: string): string {
  return host.toLowerCase().replace(/^www\./, "");
}

// Gleiche Domain wie die Webseite zuerst, darin allgemeine Postfaecher
// (info@) vor persoenlichen; fremde Domains (bluewin, gmail) zuletzt.
export function ordneEmails(emails: string[], website: string | null): string[] {
  let host = "";
  try {
    host = website ? ohneWww(new URL(website).hostname) : "";
  } catch {
    host = "";
  }
  const rang = (e: string) => {
    const [lokal, domain] = e.split("@");
    const eigene = host && (domain === host || domain.endsWith("." + host) || host.endsWith("." + domain));
    return (eigene ? 0 : 2) + (ALLGEMEIN.test(lokal) ? 0 : 1);
  };
  return [...new Set(emails)].sort((a, b) => rang(a) - rang(b) || a.localeCompare(b));
}

export function istAllgemeinesPostfach(email: string): boolean {
  return ALLGEMEIN.test(email.split("@")[0] ?? "");
}

// „anna.muster@…“ -> Anna / Muster. Nur bei eindeutigem Muster vorname.nachname,
// sonst kein Name (lieber leer als falsch).
export function nameAusEmail(email: string): { vorname: string; nachname: string } | null {
  const lokal = email.split("@")[0] ?? "";
  const m = lokal.match(/^([a-zäöüéè]{2,})[._-]([a-zäöüéè]{2,}(?:-[a-zäöüéè]{2,})?)$/i);
  // „info.bern@“ oder „team-zuerich@“ sind Postfaecher, keine Personen.
  if (!m || ALLGEMEIN.test(m[1]) || ALLGEMEIN.test(m[2])) return null;
  const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  return { vorname: gross(m[1]), nachname: m[2].split("-").map(gross).join("-") };
}

// Links auf Kontakt-, Impressum- und Team-Seiten derselben Webseite, die
// wichtigsten zuerst.
const UNTERSEITE = /(kontakt|contact|impressum|imprint|team|ueber-uns|uber-uns|über-uns|about|firma|unternehmen|buero|büro)/i;

export function kontaktSeiten(html: string, basisUrl: string, max = 3): string[] {
  let basis: URL;
  try {
    basis = new URL(basisUrl);
  } catch {
    return [];
  }
  const kandidaten = new Map<string, number>();
  // Zeichenklassen enden am naechsten „<“ und sind begrenzt -- sonst
  // laeuft die Suche auf praepariertem HTML quadratisch lang.
  for (const m of html.matchAll(/<a\b[^<>]{0,500}?href\s*=\s*["']([^"'#<>]{1,500})["'][^<>]{0,500}>([\s\S]{0,200}?)<\/a>/gi)) {
    const href = m[1].trim();
    const linktext = m[2].replace(/<[^<>]{0,500}>/g, " ");
    if (!UNTERSEITE.test(href) && !UNTERSEITE.test(linktext)) continue;
    let url: URL;
    try {
      url = new URL(href, basis);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(url.protocol) || ohneWww(url.hostname) !== ohneWww(basis.hostname)) continue;
    url.hash = "";
    const schluessel = url.toString();
    if (schluessel === basis.toString()) continue;
    const s = `${href} ${linktext}`;
    const prio = /kontakt|contact/i.test(s) ? 0 : /impressum|imprint/i.test(s) ? 1 : /team/i.test(s) ? 2 : 3;
    kandidaten.set(schluessel, Math.min(prio, kandidaten.get(schluessel) ?? 9));
  }
  return [...kandidaten.entries()]
    .sort((a, b) => a[1] - b[1])
    .slice(0, max)
    .map(([u]) => u);
}

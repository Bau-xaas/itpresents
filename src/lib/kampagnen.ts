import { escapeHtml, LOGO_URL, MARKE_CYAN, MARKE_NAVY, MARKE_TEAL } from "@/lib/mail";
import { SITE } from "@/lib/site";

// Mail-Kampagnen aus dem CRM (übernommen aus Bau-XaaS, angepasst an
// IT-PRESENTS). Reine Logik ohne Datenbank und Netzwerk -- Versand in
// lib/kampagnen-versand.ts.
//
// Regeln:
// - Je Firma höchstens eine Erstmail (über alle Kampagnen) und eine
//   Erinnerung, an genau eine Person.
// - Erstmail nur an Firmen im Status „neu“; danach steht die Firma auf
//   „kontaktiert“. Die Erinnerung geht nur raus, wenn der Status noch
//   „kontaktiert“ ist -- wer reagiert hat, wird im CRM umgestellt und
//   bekommt nichts mehr.
// - Nie an Adressen auf der Sperrliste.
// - Ohne Haken „auch ohne Einwilligung“ nur an Kontakte mit
//   Werbe-Einwilligung (UWG Art. 3 Abs. 1 lit. o).

export const STATUS_VOR_ERSTMAIL = "neu";
export const STATUS_NACH_ERSTMAIL = "kontaktiert";

export const KAMPAGNEN_STATUS = [
  { key: "entwurf", label: "Entwurf", farbe: "bg-secondary text-muted-foreground" },
  { key: "aktiv", label: "Läuft", farbe: "bg-emerald-50 text-emerald-700" },
  { key: "pausiert", label: "Pausiert", farbe: "bg-amber-50 text-amber-700" },
  { key: "beendet", label: "Beendet", farbe: "bg-secondary text-muted-foreground" },
] as const;

export type KampagnenStatus = (typeof KAMPAGNEN_STATUS)[number]["key"];

export function kampagnenStatusInfo(s: string) {
  return KAMPAGNEN_STATUS.find((x) => x.key === s) ?? KAMPAGNEN_STATUS[0];
}

export const PLATZHALTER = [
  { key: "{{anrede}}", text: "„Guten Tag Frau Muster“, ohne Namen z.B. „Liebes Praxisteam“" },
  { key: "{{firma}}", text: "Name der Firma, ohne Namen „Ihr Unternehmen“" },
  { key: "{{ort}}", text: "Ort der Firma, ohne Ort „Ihrer Region“" },
  { key: "{{link}}", text: `Link zu ${SITE.name} (Mockup anfragen) mit Kampagnen-Kennung` },
  { key: "{{firma|Ihnen}}", text: "eigener Ersatz, wenn der Wert fehlt (geht bei allen)" },
] as const;

// Anrede, wenn keine Person mit Namen bekannt ist (Schlüssel = Branche).
export const ANREDE_OHNE_NAME: Record<string, string> = {
  "gesundheit-praxen": "Liebes Praxisteam",
  "pflege-spitex": "Liebes Spitex-Team",
  "treuhand-finanzen": "Liebes Treuhand-Team",
  "recht-notariat": "Sehr geehrte Damen und Herren",
  "gemeinden-verwaltung": "Sehr geehrte Damen und Herren",
  "gastronomie-hotellerie": "Liebes Gastgeber-Team",
};
const ANREDE_STANDARD = "Guten Tag";
const ERSATZ: Record<string, string> = { firma: "Ihr Unternehmen", ort: "Ihrer Region" };

export type KampagneDaten = {
  id: string;
  name: string;
  segment: string | null;
  kanton: string | null;
  auchOhneEinwilligung: boolean;
  betreff: string;
  text: string;
  erinnerungBetreff: string | null;
  erinnerungText: string | null;
  erinnerungNachTagen: number;
  tageslimit: number;
  banner?: string | null;
  erinnerungBanner?: string | null;
  neuigkeitenInErstmail?: boolean;
};

export type LeadDaten = {
  id: string;
  name: string;
  ort: string | null;
  kanton: string | null;
  segment: string;
  status: string;
};

export type KontaktDaten = {
  id: string;
  leadId: string;
  anrede: string | null;
  vorname: string | null;
  nachname: string | null;
  funktion: string;
  email: string | null;
  werbeEinwilligung: boolean;
};

export type VersandDaten = {
  kampagneId: string;
  leadId: string;
  kontaktId: string | null;
  email: string;
  schritt: number;
  status: string;
  gesendetAm: Date;
};

export type GeplanteMail = { lead: LeadDaten; kontakt: KontaktDaten; schritt: 1 | 2 };

// Wer in einer Firma die Mail bekommt: Entscheider vor Sekretariat
// (Schlüssel wie CRM_FUNKTIONEN in lib/crm.ts).
const FUNKTION_REIHENFOLGE = ["inhaber", "geschaeftsleitung", "it", "projektleiter", "verkauf", "finanzen", "sekretariat", "sonstige"];

function normEmail(e: string | null): string {
  return (e ?? "").trim().toLowerCase();
}

export function waehleEmpfaenger(
  kontakte: KontaktDaten[],
  opt: { gesperrt: Set<string>; kontoEmails: Set<string>; auchOhneEinwilligung: boolean },
): KontaktDaten | null {
  const moeglich = kontakte.filter((k) => {
    const e = normEmail(k.email);
    return e.includes("@") && !opt.gesperrt.has(e) && !opt.kontoEmails.has(e) && (k.werbeEinwilligung || opt.auchOhneEinwilligung);
  });
  const rang = (k: KontaktDaten) => {
    const i = FUNKTION_REIHENFOLGE.indexOf(k.funktion);
    return (i < 0 ? FUNKTION_REIHENFOLGE.length : i) + (k.werbeEinwilligung ? 0 : 0.5);
  };
  return moeglich.sort((a, b) => rang(a) - rang(b))[0] ?? null;
}

function passtZurZielgruppe(k: KampagneDaten, l: LeadDaten): boolean {
  return (!k.segment || l.segment === k.segment) && (!k.kanton || l.kanton === k.kanton);
}

export function istHeute(d: Date, jetzt: Date): boolean {
  return d.toISOString().slice(0, 10) === jetzt.toISOString().slice(0, 10);
}

// Was in diesem Lauf für eine Kampagne rausgehen soll: zuerst fällige
// Erinnerungen, dann Erstmails, zusammen höchstens das Tageslimit.
// kontoEmails: Adressen, die nie Werbung bekommen sollen (bei IT-PRESENTS
// ohne Kundenkonten leer; bleibt für spätere Kundenportale drin).
export function planeRunde(p: {
  kampagne: KampagneDaten;
  leads: LeadDaten[];
  kontakte: KontaktDaten[];
  versandAlle: VersandDaten[];
  gesperrt: Set<string>;
  kontoEmails: Set<string>;
  jetzt: Date;
}): GeplanteMail[] {
  const k = p.kampagne;
  const eigene = p.versandAlle.filter((v) => v.kampagneId === k.id);
  const heute = eigene.filter((v) => v.status === "gesendet" && istHeute(v.gesendetAm, p.jetzt)).length;
  let frei = Math.max(0, k.tageslimit - heute);
  if (frei === 0) return [];

  const kontakteJeLead = new Map<string, KontaktDaten[]>();
  for (const c of p.kontakte) kontakteJeLead.set(c.leadId, [...(kontakteJeLead.get(c.leadId) ?? []), c]);
  const leadsJeId = new Map(p.leads.map((l) => [l.id, l]));
  const plan: GeplanteMail[] = [];

  const hatKonto = (leadId: string) => (kontakteJeLead.get(leadId) ?? []).some((c) => p.kontoEmails.has(normEmail(c.email)));

  if (k.erinnerungText?.trim() && k.erinnerungBetreff?.trim()) {
    const faelligVor = p.jetzt.getTime() - k.erinnerungNachTagen * 86_400_000;
    const schonErinnert = new Set(eigene.filter((v) => v.schritt === 2 && v.status !== "fehler").map((v) => v.leadId));
    const erste = eigene
      .filter((v) => v.schritt === 1 && v.status === "gesendet" && v.gesendetAm.getTime() <= faelligVor && !schonErinnert.has(v.leadId))
      .sort((a, b) => a.gesendetAm.getTime() - b.gesendetAm.getTime());
    for (const v of erste) {
      if (frei === 0) break;
      const lead = leadsJeId.get(v.leadId);
      if (!lead || lead.status !== STATUS_NACH_ERSTMAIL || hatKonto(lead.id)) continue;
      const e = normEmail(v.email);
      if (p.gesperrt.has(e) || p.kontoEmails.has(e)) continue;
      const kontakt = (kontakteJeLead.get(lead.id) ?? []).find((c) => normEmail(c.email) === e);
      if (!kontakt || !(kontakt.werbeEinwilligung || k.auchOhneEinwilligung)) continue;
      plan.push({ lead, kontakt, schritt: 2 });
      frei--;
    }
  }

  // Gescheiterte Versuche zählen nicht -- der nächste Lauf versucht es erneut.
  const schonAngeschrieben = new Set(p.versandAlle.filter((v) => v.schritt === 1 && v.status !== "fehler").map((v) => v.leadId));
  for (const lead of p.leads) {
    if (frei === 0) break;
    if (lead.status !== STATUS_VOR_ERSTMAIL || !passtZurZielgruppe(k, lead) || schonAngeschrieben.has(lead.id) || hatKonto(lead.id)) continue;
    const kontakt = waehleEmpfaenger(kontakteJeLead.get(lead.id) ?? [], {
      gesperrt: p.gesperrt,
      kontoEmails: p.kontoEmails,
      auchOhneEinwilligung: k.auchOhneEinwilligung,
    });
    if (!kontakt) continue;
    plan.push({ lead, kontakt, schritt: 1 });
    frei--;
  }
  return plan;
}

export function zaehleEmpfaenger(p: Omit<Parameters<typeof planeRunde>[0], "jetzt">): number {
  return kuenftigeErstmails(p).length;
}

// Alle Firmen, die noch eine Erstmail bekommen würden, in Versand-Reihenfolge.
export function kuenftigeErstmails(p: Omit<Parameters<typeof planeRunde>[0], "jetzt">): GeplanteMail[] {
  return planeRunde({ ...p, kampagne: { ...p.kampagne, tageslimit: 1_000_000, erinnerungText: null }, jetzt: new Date() });
}

// --- Wann die Adressen einer Kampagne auslaufen ---------------------------
// Versand nur werktags (vercel.json: 30 7 * * 1-5, UTC). Schätzung:
// (offene Erstmails + jetzt fällige Erinnerungen) / Tageslimit.
export const AUSLAUF_WARNUNG_WERKTAGE = 3;
const VERSAND_UTC = { stunde: 7, minute: 30 };

function istWerktag(d: Date): boolean {
  const t = d.getUTCDay();
  return t >= 1 && t <= 5;
}

function plusWerktage(d: Date, n: number): Date {
  const x = new Date(d);
  for (let i = 0; i < n; i++) {
    do x.setUTCDate(x.getUTCDate() + 1);
    while (!istWerktag(x));
  }
  return x;
}

export type AuslaufZustand = "laeuft" | "bald" | "leer";
export type Auslauf = {
  offen: number;
  versandtage: number;
  letzteErstmail: Date | null;
  letzteErinnerung: Date | null;
  zustand: AuslaufZustand;
};

export function berechneAuslauf(p: {
  offen: number;
  tageslimit: number;
  erinnerungNachTagen: number | null;
  erinnerungenFaellig?: number;
  jetzt: Date;
}): Auslauf {
  if (p.offen <= 0) return { offen: 0, versandtage: 0, letzteErstmail: null, letzteErinnerung: null, zustand: "leer" };
  if (p.tageslimit <= 0) return { offen: p.offen, versandtage: Infinity, letzteErstmail: null, letzteErinnerung: null, zustand: "laeuft" };
  const versandtage = Math.ceil((p.offen + Math.max(0, p.erinnerungenFaellig ?? 0)) / p.tageslimit);
  const heute = new Date(Date.UTC(p.jetzt.getUTCFullYear(), p.jetzt.getUTCMonth(), p.jetzt.getUTCDate(), VERSAND_UTC.stunde, VERSAND_UTC.minute));
  const erster = istWerktag(heute) && p.jetzt < heute ? heute : plusWerktage(heute, 1);
  const letzteErstmail = plusWerktage(erster, versandtage - 1);
  let letzteErinnerung: Date | null = null;
  if (p.erinnerungNachTagen != null) {
    letzteErinnerung = new Date(letzteErstmail);
    letzteErinnerung.setUTCDate(letzteErinnerung.getUTCDate() + p.erinnerungNachTagen);
    if (!istWerktag(letzteErinnerung)) letzteErinnerung = plusWerktage(letzteErinnerung, 1);
  }
  return {
    offen: p.offen,
    versandtage,
    letzteErstmail,
    letzteErinnerung,
    zustand: versandtage <= AUSLAUF_WARNUNG_WERKTAGE ? "bald" : "laeuft",
  };
}

export function auslaufDatum(d: Date): string {
  return d.toLocaleDateString("de-CH", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Europe/Zurich" });
}

export function auslaufText(a: Auslauf): string {
  if (a.zustand === "leer") return "Ausgelaufen: keine offenen Erstmails mehr";
  if (!a.letzteErstmail) return `${a.offen} Erstmails offen`;
  return `Adressen reichen bis ca. ${auslaufDatum(a.letzteErstmail)} (${a.versandtage} ${a.versandtage === 1 ? "Versandtag" : "Versandtage"})`;
}

export function kampagnenSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "kampagne"
  );
}

const SITE_HOST = (() => {
  try {
    return new URL(SITE.url).hostname.replace(/^www\./, "");
  } catch {
    return "it-presents.ch";
  }
})();

function setzeKennung(u: URL, kampagne: string) {
  u.searchParams.set("utm_source", "kampagne");
  u.searchParams.set("utm_medium", "email");
  u.searchParams.set("utm_campaign", kampagnenSlug(kampagne));
}

// {{link}}: direkt zum Konfigurator, mit Kampagnen-Kennung.
export function kampagnenLink(name: string): string {
  const u = new URL("/loesung-finden", SITE.url);
  setzeKennung(u, name);
  return u.toString();
}

// null = keine Person mit Anrede und Nachname bekannt.
export function anredeMitName(k: Pick<KontaktDaten, "anrede" | "nachname">): string | null {
  return k.anrede?.trim() && k.nachname?.trim() ? `Guten Tag ${k.anrede.trim()} ${k.nachname.trim()}` : null;
}

export function anredeFuer(k: Pick<KontaktDaten, "anrede" | "nachname">, segment?: string | null): string {
  return anredeMitName(k) ?? (segment && ANREDE_OHNE_NAME[segment]) ?? ANREDE_STANDARD;
}

// {{name}} oder {{name|Ersatz}}. Fehlt der Wert, gilt der eigene Ersatz,
// sonst der Standard.
export function setzePlatzhalter(
  vorlage: string,
  w: {
    lead: Pick<LeadDaten, "name" | "ort"> & { segment?: string | null };
    kontakt: Pick<KontaktDaten, "anrede" | "nachname">;
    link: string;
  },
): string {
  const werte: Record<string, string | null> = {
    anrede: anredeMitName(w.kontakt),
    firma: w.lead.name?.trim() || null,
    ort: w.lead.ort?.trim() || null,
    link: w.link,
  };
  return vorlage.replace(/\{\{\s*(anrede|firma|ort|link)\s*(?:\|([^}]*))?\}\}/gi, (_, roh: string, ersatz?: string) => {
    const name = roh.toLowerCase();
    const wert = werte[name];
    if (wert) return wert;
    if (ersatz?.trim()) return ersatz.trim();
    if (name === "anrede") return anredeFuer(w.kontakt, w.lead.segment);
    return ERSATZ[name] ?? "";
  });
}

// Absender-Angaben, die jede Werbe-Mail tragen muss (UWG: richtige Angabe
// des Absenders, Hinweis auf Ablehnungsmöglichkeit). Adresse aus lib/site.ts.
export const ABSENDER_ZEILE = `${SITE.name} · ${SITE.inhaber} · ${SITE.ort} · ${SITE_HOST}`;

export type MailNeuigkeit = { titel: string; text: string; link?: string | null };
export type MailArtikel = { titel: string; beschreibung: string; link: string };

const SCHRIFT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const KNOPF_TEXT = "Lösung finden & Mockup anfragen";

// Banner-Bilder: Mechanismus wie Bau-XaaS (public/mail/banner-<key>.png), aber
// noch ohne Bilder. Zum Aktivieren Bild nach public/mail legen und hier eintragen.
export type MailBannerEintrag = { key: string; label: string; alt: string };
export const MAIL_BANNER: MailBannerEintrag[] = [];

export function mailBanner(key: string | null | undefined) {
  const b = MAIL_BANNER.find((x) => x.key === key);
  return b ? { ...b, url: `${SITE.url}/mail/banner-${b.key}.png` } : null;
}

export const TEXT_FORMATE = [
  { beispiel: `[Beispiel ansehen](${SITE.url}/vorgehen)`, text: "Link mit eigenem Text; allein auf einer Zeile = Knopf" },
  { beispiel: "[kasten]", text: "Kasten „So arbeiten wir“ mit Knopf zum Konfigurator; [kasten: vorgehen] = Knopf zum Vorgehen" },
  { beispiel: "• Punkt", text: "Aufzählung mit Haken" },
] as const;

// Hängt die Kampagnen-Kennung an Links auf die eigene Seite.
export function mitKampagnenKennung(url: string, kampagne: string): string {
  try {
    const u = new URL(url, SITE.url);
    if (u.hostname.replace(/^www\./, "") !== SITE_HOST) return url;
    setzeKennung(u, kampagne);
    return u.toString();
  } catch {
    return url;
  }
}

const AUFZAEHLUNG = /^\s*[•\-*–]\s+/;
const NUR_LINK = /^\s*(https?:\/\/\S+)\s*$/;
const MD_LINK = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g;
const NUR_MD_LINK = /^\s*\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)\s*$/;
const NUR_BILD = /^\s*\[bild:\s*([a-z0-9-]+)\s*\]\s*$/i;
const NUR_KASTEN = /^\s*\[kasten(?::\s*([a-z-]+))?\s*\]\s*$/i;

type Darstellung = { kennung: (url: string) => string; segment?: string | null };

// Kasten „So arbeiten wir“ -- als HTML-Text statt Bild, damit Outlook ihn
// auch ohne Bilder zeigt.
export const KASTEN_TITEL = "Individuelle Software für Ihr KMU – zuerst als Mockup";
export const KASTEN_REICHWEITE = "Ein Ansprechpartner in der Schweiz – für jede Branche";
export const KASTEN_STUFEN = [
  { nr: 1, titel: "Mockup", text: "klickbarer Prototyp in wenigen Tagen, zum Fixpreis" },
  { nr: 2, titel: "Analyse", text: "Requirements Engineering und Business-Analyse mit Ihrem Team" },
  { nr: 3, titel: "Umsetzung & Betrieb", text: "iterative Entwicklung, Einführung, Service und Kennzahlen" },
] as const;
const KASTEN_KNOPF = "Lösung finden – in drei Minuten";
const KASTEN_ZIEL: Record<string, { pfad: string; knopf: string }> = {
  "": { pfad: "/loesung-finden", knopf: KASTEN_KNOPF },
  vorgehen: { pfad: "/vorgehen", knopf: "So arbeiten wir" },
  branchen: { pfad: "/branchen", knopf: "Lösungen für Ihre Branche" },
};
export const KASTEN_ZIELE = [
  { marke: "[kasten]", label: "Knopf zum Konfigurator" },
  { marke: "[kasten: vorgehen]", label: "Knopf zum Vorgehen" },
  { marke: "[kasten: branchen]", label: "Knopf zu den Branchen" },
] as const;

function kastenZiel(art: string | null | undefined) {
  return KASTEN_ZIEL[art?.toLowerCase() ?? ""] ?? KASTEN_ZIEL[""];
}

export function kastenLink(art: string | null | undefined, segment?: string | null): string {
  const z = kastenZiel(art);
  // Zum Konfigurator mit vorgewählter Branche, wenn bekannt.
  if (z.pfad === "/loesung-finden" && segment && segment !== "sonstiges") return `${SITE.url}${z.pfad}?branche=${encodeURIComponent(segment)}`;
  return `${SITE.url}${z.pfad}`;
}

function kastenHtml(art: string | null | undefined, d: Darstellung): string {
  const z = kastenZiel(art);
  const stufen = KASTEN_STUFEN.map(
    (st) =>
      `<tr><td valign="top" style="padding:0 10px 6px 0"><span style="display:inline-block;width:22px;height:22px;line-height:22px;text-align:center;border-radius:999px;background:${MARKE_CYAN};color:${MARKE_NAVY};font-size:12px;font-weight:700">${st.nr}</span></td><td valign="top" style="padding:1px 0 6px;font-size:14px"><strong>${escapeHtml(st.titel)}</strong> <span style="color:#c3d2ee">– ${escapeHtml(st.text)}</span></td></tr>`,
  ).join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px"><tr><td style="padding:22px 22px 18px;background:${MARKE_NAVY};border-radius:12px;color:#ffffff">
<p style="margin:0 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:${MARKE_CYAN};font-weight:700">${escapeHtml(KASTEN_REICHWEITE)}</p>
<p style="margin:0 0 14px;font-size:19px;line-height:1.35;font-weight:700;color:#ffffff">${escapeHtml(KASTEN_TITEL)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px;color:#ffffff">${stufen}</table>
<a href="${escapeHtml(d.kennung(kastenLink(art, d.segment)))}" style="display:inline-block;padding:11px 20px;background:${MARKE_CYAN};color:${MARKE_NAVY};text-decoration:none;border-radius:999px;font-weight:700;font-size:14px">${escapeHtml(z.knopf)} →</a>
</td></tr></table>`;
}

function kastenText(art: string | null | undefined, d: Darstellung): string {
  const z = kastenZiel(art);
  return [
    KASTEN_REICHWEITE,
    KASTEN_TITEL,
    ...KASTEN_STUFEN.map((st) => `${st.nr} ${st.titel} – ${st.text}`),
    `${z.knopf}: ${d.kennung(kastenLink(art, d.segment))}`,
  ].join("\n");
}

function knopfHtml(href: string, text: string): string {
  return `<p style="margin:4px 0 20px"><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 24px;background:${MARKE_NAVY};color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600">${escapeHtml(text)}</a></p>`;
}

function bildHtml(key: string): string {
  const b = mailBanner(key);
  if (!b) return "";
  return `<p style="margin:4px 0 20px"><img src="${b.url}" width="536" alt="${escapeHtml(b.alt)}" style="display:block;width:100%;max-width:536px;height:auto;border:0;border-radius:10px;background:${MARKE_NAVY};color:#ffffff;${SCHRIFT};font-size:15px"></p>`;
}

function zeileZuHtml(z: string, d: Darstellung): string {
  const teile: string[] = [];
  let rest = 0;
  for (const m of z.matchAll(MD_LINK)) {
    teile.push(verlinke(z.slice(rest, m.index), d));
    teile.push(`<a href="${escapeHtml(d.kennung(m[2]))}" style="color:${MARKE_TEAL};font-weight:600">${escapeHtml(m[1])}</a>`);
    rest = m.index! + m[0].length;
  }
  teile.push(verlinke(z.slice(rest), d));
  return teile.join("");
}

function blockZuHtml(block: string, d: Darstellung): string {
  const zeilen = block.split("\n");
  const teile: string[] = [];
  let absatz: string[] = [];
  let liste: string[] = [];
  const absatzZu = () => {
    if (absatz.length) teile.push(`<p style="margin:0 0 16px">${absatz.map((z) => zeileZuHtml(z, d)).join("<br>")}</p>`);
    absatz = [];
  };
  const listeZu = () => {
    if (liste.length) {
      teile.push(
        `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px">${liste
          .map(
            (z) =>
              `<tr><td valign="top" style="padding:0 10px 6px 0;color:${MARKE_TEAL};font-weight:700">✓</td><td style="padding:0 0 6px">${zeileZuHtml(z, d)}</td></tr>`,
          )
          .join("")}</table>`,
      );
    }
    liste = [];
  };
  for (const z of zeilen) {
    const link = z.match(NUR_LINK)?.[1];
    const mdKnopf = z.match(NUR_MD_LINK);
    const bild = z.match(NUR_BILD)?.[1];
    const kasten = z.match(NUR_KASTEN);
    if (link || mdKnopf || bild || kasten) {
      absatzZu();
      listeZu();
      if (kasten) teile.push(kastenHtml(kasten[1], d));
      else if (link) teile.push(knopfHtml(d.kennung(link), KNOPF_TEXT));
      else if (mdKnopf) teile.push(knopfHtml(d.kennung(mdKnopf[2]), mdKnopf[1]));
      else teile.push(bildHtml(bild!.toLowerCase()));
    } else if (AUFZAEHLUNG.test(z)) {
      absatzZu();
      liste.push(z.replace(AUFZAEHLUNG, ""));
    } else {
      listeZu();
      absatz.push(z);
    }
  }
  absatzZu();
  listeZu();
  return teile.join("");
}

function linkPfad(url: string): string {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}`;
  } catch {
    return url;
  }
}

function neuigkeitenHtml(n: MailNeuigkeit[], artikel: MailArtikel[]): string {
  if (n.length === 0 && artikel.length === 0) return "";
  const neu = n.length
    ? `<tr><td style="padding:20px 22px;background:${MARKE_NAVY};border-radius:12px;color:#ffffff">
<p style="margin:0 0 10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${MARKE_CYAN}">Neu bei ${escapeHtml(SITE.name)}</p>
${n
  .map(
    (x) =>
      `<p style="margin:0 0 10px"><strong style="font-size:15px">${escapeHtml(x.titel)}</strong><br><span style="font-size:14px;color:#c3d2ee">${escapeHtml(x.text)}</span>${
        x.link ? `<br><a href="${escapeHtml(x.link)}" style="font-size:13px;color:#ffffff;text-decoration:underline">Ansehen →</a>` : ""
      }</p>`,
  )
  .join("")}
</td></tr><tr><td style="height:14px"></td></tr>`
    : "";
  const ratgeber = artikel.length
    ? `<tr><td style="padding:4px 0 0">
<p style="margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${MARKE_TEAL}">Aus dem Ratgeber</p>
${artikel
  .map(
    (a) =>
      `<a href="${escapeHtml(a.link)}" style="display:block;margin:0 0 8px;padding:12px 14px;border:1px solid #dde3ec;border-radius:10px;text-decoration:none;color:#1a1a1a"><strong style="font-size:14px;color:${MARKE_NAVY}">${escapeHtml(a.titel)}</strong><br><span style="font-size:13px;color:#555">${escapeHtml(a.beschreibung)}</span></a>`,
  )
  .join("")}
</td></tr>`
    : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px">${neu}${ratgeber}</table>`;
}

// Kampagnen-Mail: Text wie eine persönliche Mail, aufgeräumt -- Aufzählungen
// mit Haken, Link als Knopf, Logo in der Fusszeile; Neuigkeiten in der
// Erinnerung (und auf Wunsch in der Erstmail).
export function baueKampagnenMail(p: {
  betreff: string;
  text: string;
  abmeldeUrl: string;
  neuigkeiten?: MailNeuigkeit[];
  artikel?: MailArtikel[];
  banner?: string | null;
  bannerLink?: string | null;
  kampagne?: string | null;
  segment?: string | null;
}): {
  betreff: string;
  text: string;
  html: string;
} {
  const neuigkeiten = p.neuigkeiten ?? [];
  const verlinkt = new Set(neuigkeiten.map((n) => (n.link ? linkPfad(n.link) : null)).filter(Boolean));
  const artikel = (p.artikel ?? []).filter((a) => !verlinkt.has(linkPfad(a.link))).slice(0, 2);
  const extraText = [
    neuigkeiten.length
      ? `NEU BEI ${SITE.name}\n${neuigkeiten.map((n) => `- ${n.titel}: ${n.text}${n.link ? ` (${n.link})` : ""}`).join("\n")}`
      : "",
    artikel.length ? `AUS DEM RATGEBER\n${artikel.map((a) => `- ${a.titel}: ${a.link}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const fuss = `--\n${ABSENDER_ZEILE}\nSie möchten keine weiteren Mails von uns? Abmelden: ${p.abmeldeUrl}`;
  const d: Darstellung = { kennung: (u) => (p.kampagne ? mitKampagnenKennung(u, p.kampagne) : u), segment: p.segment };
  const text = [textFassung(p.text, d), extraText, fuss].filter(Boolean).join("\n\n");

  const inhalt = p.text
    .trim()
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => blockZuHtml(b, d))
    .join("");
  const banner = mailBanner(p.banner);
  const bannerBild = banner
    ? `<img src="${banner.url}" width="600" alt="${escapeHtml(banner.alt)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:14px 14px 0 0;background:${MARKE_NAVY};color:#ffffff;${SCHRIFT};font-size:15px">`
    : "";
  const bannerZeile = banner
    ? `<tr><td style="padding:0">${p.bannerLink ? `<a href="${escapeHtml(d.kennung(p.bannerLink))}" style="text-decoration:none">${bannerBild}</a>` : bannerBild}</td></tr>`
    : "";
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6fa">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fa"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px">
${bannerZeile}
<tr><td style="padding:32px 32px 8px;${SCHRIFT};font-size:15px;line-height:1.6;color:#1a1a1a">
${inhalt}
${neuigkeitenHtml(neuigkeiten, artikel)}
</td></tr>
<tr><td style="padding:8px 32px 28px;${SCHRIFT}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #dde3ec"><tr>
<td width="56" valign="middle" style="padding:18px 14px 0 0"><a href="${escapeHtml(d.kennung(SITE.url))}"><img src="${LOGO_URL}" width="44" height="44" alt="${escapeHtml(SITE.name)}" style="display:block;width:44px;height:44px;border:0;border-radius:8px"></a></td>
<td valign="middle" style="padding:18px 0 0;font-size:12px;line-height:1.55;color:#6b7280">${escapeHtml(ABSENDER_ZEILE)}<br>Sie möchten keine weiteren Mails von uns? <a href="${escapeHtml(p.abmeldeUrl)}" style="color:#6b7280">Abmelden</a></td>
</tr></table>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { betreff: p.betreff.trim(), text, html };
}

const NACKTE_URL = /https?:\/\/[^\s<>"]+/g;

function urlTeile(text: string): { text: string; url: boolean }[] {
  const teile: { text: string; url: boolean }[] = [];
  let rest = 0;
  for (const m of text.matchAll(NACKTE_URL)) {
    let u = m[0];
    for (;;) {
      const letztes = u[u.length - 1];
      if (".,;:!?'»›“”’".includes(letztes)) u = u.slice(0, -1);
      else if (letztes === ")" && u.split(")").length > u.split("(").length) u = u.slice(0, -1);
      else break;
    }
    if (!/^https?:\/\/./.test(u)) continue;
    teile.push({ text: text.slice(rest, m.index), url: false }, { text: u, url: true });
    rest = m.index + u.length;
  }
  teile.push({ text: text.slice(rest), url: false });
  return teile;
}

function verlinke(roh: string, d: Darstellung): string {
  return urlTeile(roh)
    .map((t) => (t.url ? `<a href="${escapeHtml(d.kennung(t.text))}" style="color:${MARKE_TEAL}">${escapeHtml(t.text)}</a>` : escapeHtml(t.text)))
    .join("");
}

// Reiner Text (Mailprogramme ohne HTML): [Text](url) -> „Text: url“, Bilder fallen weg.
function textFassung(vorlage: string, d: Darstellung): string {
  return vorlage
    .trim()
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((z) => !NUR_BILD.test(z))
    .map((z) => {
      const kasten = z.match(NUR_KASTEN);
      if (kasten) return kastenText(kasten[1], d);
      const nackt = (s: string) => urlTeile(s).map((t) => (t.url ? d.kennung(t.text) : t.text)).join("");
      let aus = "";
      let rest = 0;
      for (const m of z.matchAll(MD_LINK)) {
        aus += nackt(z.slice(rest, m.index)) + `${m[1]}: ${d.kennung(m[2])}`;
        rest = m.index + m[0].length;
      }
      return aus + nackt(z.slice(rest));
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

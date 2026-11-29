import { and, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { crmKampagnen, crmKontakte, crmLeads, crmNeuigkeiten, crmSperrliste, crmVersand } from "@/db/schema";
import { abmeldeUrl } from "@/lib/abmelde-token";
import {
  auslaufText,
  baueKampagnenMail,
  berechneAuslauf,
  kuenftigeErstmails,
  kampagnenLink,
  mitKampagnenKennung,
  planeRunde,
  setzePlatzhalter,
  STATUS_NACH_ERSTMAIL,
  STATUS_VOR_ERSTMAIL,
  type Auslauf,
  type GeplanteMail,
  type KampagneDaten,
  type MailArtikel,
  type MailNeuigkeit,
} from "@/lib/kampagnen";
import { antwortAdresse, escapeHtml, mailKnopf, mailRahmen, sendeMail } from "@/lib/mail";
import { SITE } from "@/lib/site";

// Versand der CRM-Kampagnen (Regeln in lib/kampagnen.ts). Wird täglich vom
// Cron (api/cron/kampagnen) und auf Knopfdruck im Admin aufgerufen.

export const KAMPAGNEN_ABSENDER = process.env.KAMPAGNEN_ABSENDER?.trim() || `${SITE.name} <hallo@news.it-presents.ch>`;
// Eigener Resend-Schlüssel für die Kampagnen-Domain; ohne ihn RESEND_API_KEY.
export const KAMPAGNEN_SCHLUESSEL = process.env.RESEND_KAMPAGNEN_API_KEY?.trim() || undefined;
// Schutz gegen Ausreisser: mehr als das geht in einem Lauf nie raus.
const MAX_JE_LAUF = 200;

export async function ladeKampagnenDaten() {
  const [leads, kontakte, versandAlle, sperre] = await Promise.all([
    db
      .select({
        id: crmLeads.id,
        name: crmLeads.name,
        ort: crmLeads.ort,
        kanton: crmLeads.kanton,
        segment: crmLeads.segment,
        status: crmLeads.status,
      })
      .from(crmLeads)
      .orderBy(crmLeads.importiertAm),
    db
      .select({
        id: crmKontakte.id,
        leadId: crmKontakte.leadId,
        anrede: crmKontakte.anrede,
        vorname: crmKontakte.vorname,
        nachname: crmKontakte.nachname,
        funktion: crmKontakte.funktion,
        email: crmKontakte.email,
        werbeEinwilligung: crmKontakte.werbeEinwilligung,
      })
      .from(crmKontakte),
    db
      .select({
        kampagneId: crmVersand.kampagneId,
        leadId: crmVersand.leadId,
        kontaktId: crmVersand.kontaktId,
        email: crmVersand.email,
        schritt: crmVersand.schritt,
        status: crmVersand.status,
        gesendetAm: crmVersand.gesendetAm,
      })
      .from(crmVersand),
    db.select({ email: crmSperrliste.email }).from(crmSperrliste),
  ]);
  return {
    leads,
    kontakte,
    versandAlle,
    gesperrt: new Set(sperre.map((s) => s.email.toLowerCase())),
    // Keine Kundenkonten bei IT-PRESENTS -- bleibt leer.
    kontoEmails: new Set<string>(),
  };
}

// Für die Erinnerung: die letzten drei Neuigkeiten der vergangenen 30 Tage.
// Ratgeber-Artikel gibt es noch keine (neuesteArtikel liefert leer).
export type ErinnerungsZusatz = { neuigkeiten: MailNeuigkeit[]; artikel: { titel: string; beschreibung: string; pfad: string }[] };

export async function ladeErinnerungsZusatz(): Promise<ErinnerungsZusatz> {
  const seit = new Date(Date.now() - 30 * 86_400_000);
  const neuigkeiten = await db
    .select({ titel: crmNeuigkeiten.titel, text: crmNeuigkeiten.text, link: crmNeuigkeiten.link })
    .from(crmNeuigkeiten)
    .where(gte(crmNeuigkeiten.createdAt, seit))
    .orderBy(desc(crmNeuigkeiten.createdAt))
    .limit(3)
    .catch((err) => {
      console.error("kampagnen: Neuigkeiten nicht ladbar (ohne Banner weiter)", err);
      return [];
    });
  return { neuigkeiten, artikel: neuesteArtikel() };
}

// Platz für einen späteren Ratgeber/Blog: { titel, beschreibung, pfad }.
export function neuesteArtikel(): { titel: string; beschreibung: string; pfad: string }[] {
  return [];
}

export function mailFuer(
  kampagne: KampagneDaten,
  g: Pick<GeplanteMail, "lead" | "kontakt" | "schritt">,
  abmelde: string,
  zusatz?: ErinnerungsZusatz | null,
) {
  const link = kampagnenLink(kampagne.name);
  const betreff = g.schritt === 2 ? kampagne.erinnerungBetreff! : kampagne.betreff;
  const text = g.schritt === 2 ? kampagne.erinnerungText! : kampagne.text;
  const w = { lead: g.lead, kontakt: g.kontakt, link };
  const mitZusatz = (g.schritt === 2 || kampagne.neuigkeitenInErstmail) && zusatz;
  const artikel: MailArtikel[] = mitZusatz
    ? zusatz.artikel.map((a) => ({ titel: a.titel, beschreibung: a.beschreibung, link: mitKampagnenKennung(`${SITE.url}${a.pfad}`, kampagne.name) }))
    : [];
  const neuigkeiten: MailNeuigkeit[] = mitZusatz
    ? zusatz.neuigkeiten.map((n) => ({ ...n, link: n.link ? mitKampagnenKennung(n.link, kampagne.name) : null }))
    : [];
  return baueKampagnenMail({
    betreff: setzePlatzhalter(betreff, w),
    text: setzePlatzhalter(text, w),
    abmeldeUrl: abmelde,
    neuigkeiten,
    artikel,
    banner: g.schritt === 2 ? kampagne.erinnerungBanner : kampagne.banner,
    bannerLink: link,
    kampagne: kampagne.name,
    segment: g.lead.segment ?? kampagne.segment,
  });
}

async function sendeEine(kampagne: KampagneDaten, g: GeplanteMail, zusatz: ErinnerungsZusatz): Promise<boolean> {
  const email = g.kontakt.email!.trim().toLowerCase();
  const abmelde = abmeldeUrl(email);
  if (!abmelde) return false;
  const antwortAn = antwortAdresse();

  // Zuerst den Platz im Protokoll belegen (eindeutig je Kampagne/Firma/
  // Schritt) -- so kann ein zweiter, gleichzeitiger Lauf nicht doppelt senden.
  const [platz] = await db
    .insert(crmVersand)
    .values({ kampagneId: kampagne.id, leadId: g.lead.id, kontaktId: g.kontakt.id, email, schritt: g.schritt, status: "laeuft" })
    .onConflictDoUpdate({
      target: [crmVersand.kampagneId, crmVersand.leadId, crmVersand.schritt],
      set: { status: "laeuft", fehler: null, kontaktId: g.kontakt.id, email },
      setWhere: sql`${crmVersand.status} = 'fehler'`,
    })
    .returning({ id: crmVersand.id });
  if (!platz) return false;

  const mail = mailFuer(kampagne, g, abmelde, zusatz);
  const r = await sendeMail({
    an: email,
    betreff: mail.betreff,
    text: mail.text,
    html: mail.html,
    von: KAMPAGNEN_ABSENDER,
    schluessel: KAMPAGNEN_SCHLUESSEL,
    antwortAn,
    kopfzeilen: {
      "List-Unsubscribe": `<${abmelde.replace("/abmelden?", "/api/abmelden?")}>, <mailto:${antwortAn}?subject=Abmelden>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
  const jetzt = new Date();
  await db
    .update(crmVersand)
    .set(r.ok ? { status: "gesendet", gesendetAm: jetzt } : { status: "fehler", fehler: r.grund, gesendetAm: jetzt })
    .where(eq(crmVersand.id, platz.id));
  if (r.ok) {
    await db
      .update(crmLeads)
      .set({
        letzterKontaktAm: jetzt,
        aktualisiertAm: jetzt,
        ...(g.schritt === 1
          ? { status: sql`CASE WHEN ${crmLeads.status} = ${STATUS_VOR_ERSTMAIL} THEN ${STATUS_NACH_ERSTMAIL} ELSE ${crmLeads.status} END` }
          : {}),
      })
      .where(eq(crmLeads.id, g.lead.id));
  }
  return r.ok;
}

export type RundenErgebnis = { kampagne: string; gesendet: number; fehler: number; geplant: number }[];

export async function fuehreKampagnenRundeAus(opt: { kampagneId?: string } = {}): Promise<RundenErgebnis> {
  const kampagnen = await db
    .select()
    .from(crmKampagnen)
    .where(opt.kampagneId ? and(eq(crmKampagnen.id, opt.kampagneId), eq(crmKampagnen.status, "aktiv")) : eq(crmKampagnen.status, "aktiv"));
  if (kampagnen.length === 0) return [];

  const [daten, zusatz] = await Promise.all([ladeKampagnenDaten(), ladeErinnerungsZusatz()]);
  await setzeAuslaufWarnungenZurueck(kampagnen, daten).catch((err) => console.error("kampagnen: Warnmarken nicht zurückgesetzt", err));
  const ergebnis: RundenErgebnis = [];
  let gesamt = 0;
  for (const k of kampagnen) {
    const plan = planeRunde({ kampagne: k, ...daten, jetzt: new Date() }).slice(0, Math.max(0, MAX_JE_LAUF - gesamt));
    let gesendet = 0;
    let fehler = 0;
    for (const g of plan) {
      const ok = await sendeEine(k, g, zusatz);
      if (ok) gesendet++;
      else fehler++;
      // Erstmail belegt die Firma auch für die nächste Kampagne im selben Lauf.
      daten.versandAlle.push({
        kampagneId: k.id,
        leadId: g.lead.id,
        kontaktId: g.kontakt.id,
        email: g.kontakt.email!,
        schritt: g.schritt,
        status: ok ? "gesendet" : "fehler",
        gesendetAm: new Date(),
      });
    }
    gesamt += plan.length;
    ergebnis.push({ kampagne: k.name, gesendet, fehler, geplant: plan.length });
  }
  await pruefeAuslaufWarnungen(kampagnen, daten).catch((err) => console.error("kampagnen: Auslauf-Warnung fehlgeschlagen", err));
  return ergebnis;
}

type KampagnenZeile = typeof crmKampagnen.$inferSelect;

export function auslaufFuer(k: KampagnenZeile, daten: Awaited<ReturnType<typeof ladeKampagnenDaten>>, jetzt = new Date()): Auslauf {
  const mitErinnerung = !!(k.erinnerungText?.trim() && k.erinnerungBetreff?.trim());
  return berechneAuslauf({
    offen: kuenftigeErstmails({ kampagne: k, ...daten }).length,
    erinnerungenFaellig: mitErinnerung
      ? planeRunde({ kampagne: { ...k, tageslimit: 1_000_000 }, ...daten, jetzt }).filter((g) => g.schritt === 2).length
      : 0,
    tageslimit: k.tageslimit,
    erinnerungNachTagen: mitErinnerung ? k.erinnerungNachTagen : null,
    jetzt,
  });
}

// Aktive Kampagnen, deren Adressen bald oder ganz ausgegangen sind -- für den
// Hinweis oben im CRM und auf der Kampagnenseite.
export async function ladeAuslaufHinweise(): Promise<{ id: string; name: string; text: string; zustand: "bald" | "leer" }[]> {
  const aktive = await db.select().from(crmKampagnen).where(eq(crmKampagnen.status, "aktiv"));
  if (aktive.length === 0) return [];
  const daten = await ladeKampagnenDaten();
  const hinweise: { id: string; name: string; text: string; zustand: "bald" | "leer" }[] = [];
  for (const k of aktive) {
    const a = auslaufFuer(k, daten);
    if (a.zustand !== "laeuft") hinweise.push({ id: k.id, name: k.name, text: auslaufText(a), zustand: a.zustand });
  }
  return hinweise;
}

async function setzeAuslaufWarnungenZurueck(kampagnen: KampagnenZeile[], daten: Awaited<ReturnType<typeof ladeKampagnenDaten>>) {
  for (const k of kampagnen) {
    if (!k.warnungBaldAm && !k.warnungLeerAm) continue;
    if (auslaufFuer(k, daten).zustand !== "laeuft") continue;
    await db.update(crmKampagnen).set({ warnungBaldAm: null, warnungLeerAm: null }).where(eq(crmKampagnen.id, k.id));
    k.warnungBaldAm = null;
    k.warnungLeerAm = null;
  }
}

// Warnmail an den Inhaber: je Kampagne einmal „bald“ und einmal „leer“.
// Die Marke wird VOR dem Senden atomar belegt -- so senden Cron und „Jetzt
// senden“ nie beide. Scheitert der Versand, wird sie wieder freigegeben.
async function pruefeAuslaufWarnungen(kampagnen: KampagnenZeile[], daten: Awaited<ReturnType<typeof ladeKampagnenDaten>>) {
  for (const k of kampagnen) {
    const a = auslaufFuer(k, daten);
    if (a.zustand === "laeuft") continue;
    const leer = a.zustand === "leer";
    const spalte = leer ? crmKampagnen.warnungLeerAm : crmKampagnen.warnungBaldAm;
    const jetzt = new Date();
    const [belegt] = await db
      .update(crmKampagnen)
      .set(leer ? { warnungLeerAm: jetzt } : { warnungBaldAm: jetzt })
      .where(and(eq(crmKampagnen.id, k.id), isNull(spalte)))
      .returning({ id: crmKampagnen.id });
    if (!belegt) continue;
    const r = await sendeMail({ an: antwortAdresse(), ...auslaufWarnMail(k, a) });
    if (!r.ok) {
      console.error("kampagnen: Auslauf-Warnung nicht gesendet", k.name, r.grund);
      await db
        .update(crmKampagnen)
        .set(leer ? { warnungLeerAm: null } : { warnungBaldAm: null })
        .where(eq(crmKampagnen.id, k.id));
      continue;
    }
    if (leer) await db.update(crmKampagnen).set({ warnungBaldAm: jetzt }).where(and(eq(crmKampagnen.id, k.id), isNull(crmKampagnen.warnungBaldAm)));
  }
}

export function auslaufWarnMail(k: Pick<KampagnenZeile, "name">, a: Auslauf): { betreff: string; text: string; html: string } {
  const leer = a.zustand === "leer";
  const betreff = leer ? `Kampagne „${k.name}“: keine neuen Adressen mehr` : `Kampagne „${k.name}“: ${auslaufText(a)}`;
  const satz = leer
    ? "Alle Firmen dieser Kampagne haben ihre Erstmail bekommen. Fällige Erinnerungen gehen weiter raus; neue Erstmails gibt es erst mit neuen Leads."
    : `${auslaufText(a)}. Danach bekommt niemand mehr eine Erstmail, solange keine neuen Leads dazukommen.`;
  const importLink = `${SITE.url}/admin/crm/import`;
  const kampagnenLinkAdmin = `${SITE.url}/admin/crm/kampagnen`;
  return {
    betreff,
    text: `${satz}

Leads nachladen: ${importLink}
Kampagnen: ${kampagnenLinkAdmin}`,
    html: mailRahmen(
      `<p style="margin:0 0 16px">${escapeHtml(satz)}</p><p style="margin:0 0 12px">${mailKnopf(importLink, "Leads nachladen")}</p><p style="margin:0"><a href="${kampagnenLinkAdmin}">Zu den Kampagnen</a></p>`,
    ),
  };
}

export async function sperreEmail(email: string, grund: "abgemeldet" | "von_hand" | "unzustellbar") {
  const e = email.trim().toLowerCase();
  await db.insert(crmSperrliste).values({ email: e, grund }).onConflictDoNothing();
  // Kontakte mit dieser Adresse verlieren eine allfällige Einwilligung.
  await db.update(crmKontakte).set({ werbeEinwilligung: false }).where(sql`lower(${crmKontakte.email}) = ${e}`);
}

export async function versandStatistik(kampagneIds: string[]) {
  if (kampagneIds.length === 0) return new Map<string, { erst: number; erinnerung: number; fehler: number }>();
  const zeilen = await db
    .select({
      kampagneId: crmVersand.kampagneId,
      schritt: crmVersand.schritt,
      status: crmVersand.status,
      anzahl: sql<number>`count(*)::int`,
    })
    .from(crmVersand)
    .where(inArray(crmVersand.kampagneId, kampagneIds))
    .groupBy(crmVersand.kampagneId, crmVersand.schritt, crmVersand.status);
  const m = new Map<string, { erst: number; erinnerung: number; fehler: number }>();
  for (const z of zeilen) {
    const s = m.get(z.kampagneId) ?? { erst: 0, erinnerung: 0, fehler: 0 };
    if (z.status === "fehler") s.fehler += z.anzahl;
    else if (z.status === "gesendet" && z.schritt === 1) s.erst += z.anzahl;
    else if (z.status === "gesendet" && z.schritt === 2) s.erinnerung += z.anzahl;
    m.set(z.kampagneId, s);
  }
  return m;
}

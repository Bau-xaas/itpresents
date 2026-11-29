"use server";

import { randomUUID } from "crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { crmAnfragen, crmKontakte, crmLeads, crmPlacesAbrufe } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import {
  baueSuchbegriff,
  crmFunktionInfo,
  crmSegmentInfo,
  istCrmStatus,
  MANUELL_PRAEFIX,
  type LeadKandidat,
} from "@/lib/crm";
import { suchePlaces } from "@/lib/google-places";
import { istAllgemeinesPostfach, nameAusEmail } from "@/lib/email-finder";
import { sucheEmailsAufWebseite } from "@/lib/email-suche";

export type SuchErgebnis =
  | {
      ok: true;
      suchbegriff: string;
      leads: (LeadKandidat & { schonImportiert: boolean })[];
      naechsteSeite: string | null;
    }
  | { ok: false; fehler: string };

// Sucht bei Google, importiert noch NICHT -- der Nutzer waehlt in der Vorschau
// aus, was ins CRM soll. Schon vorhandene Betriebe werden markiert.
export async function sucheLeads(params: {
  segment: string;
  ort: string;
  freitext: string;
  seite?: string | null;
}): Promise<SuchErgebnis> {
  await requireAdmin();
  const suchbegriff = baueSuchbegriff(params.segment, params.ort, params.freitext);
  if (!suchbegriff.trim()) return { ok: false, fehler: "Bitte einen Ort oder Suchbegriff eingeben." };

  const ergebnis = await suchePlaces({
    suchbegriff,
    includedType: params.freitext.trim() ? null : crmSegmentInfo(params.segment).includedType,
    seite: params.seite,
  });

  // Auch fehlgeschlagene Abfragen zaehlen -- Google verrechnet sie je nach
  // Fehler trotzdem, und die Zahl soll ehrlich sein.
  await db
    .insert(crmPlacesAbrufe)
    .values({ suchbegriff, treffer: ergebnis.ok ? ergebnis.leads.length : null, erfolgreich: ergebnis.ok })
    .catch((err) => console.error("crm_places_abrufe: Zaehlen fehlgeschlagen", err));

  if (!ergebnis.ok) return ergebnis;

  const ids = ergebnis.leads.map((l) => l.googlePlaceId);
  const vorhanden = ids.length
    ? await db.select({ id: crmLeads.googlePlaceId }).from(crmLeads).where(inArray(crmLeads.googlePlaceId, ids))
    : [];
  const vorhandenSet = new Set(vorhanden.map((v) => v.id));

  return {
    ok: true,
    suchbegriff,
    naechsteSeite: ergebnis.naechsteSeite,
    leads: ergebnis.leads
      .filter((l) => !l.geschlossen)
      .map((l) => ({ ...l, schonImportiert: vorhandenSet.has(l.googlePlaceId) })),
  };
}

// Importiert die ausgewaehlten Kandidaten. Ein schon vorhandener Betrieb
// bekommt nur die Google-Angaben aufgefrischt -- Status, Notiz, E-Mail und
// Ansprechperson (unsere eigenen Felder) bleiben unberuehrt.
export async function importiereLeads(params: {
  segment: string;
  suchbegriff: string;
  leads: LeadKandidat[];
}): Promise<{ ok: true; neu: number; aktualisiert: number } | { ok: false; fehler: string }> {
  await requireAdmin();
  if (params.leads.length === 0) return { ok: false, fehler: "Keine Leads ausgewählt." };

  const ids = params.leads.map((l) => l.googlePlaceId);
  const vorher = await db.select({ id: crmLeads.googlePlaceId }).from(crmLeads).where(inArray(crmLeads.googlePlaceId, ids));

  await db
    .insert(crmLeads)
    .values(
      params.leads.map((l) => ({
        googlePlaceId: l.googlePlaceId,
        name: l.name,
        segment: crmSegmentInfo(params.segment).key,
        googleKategorie: l.googleKategorie,
        adresse: l.adresse,
        plz: l.plz,
        ort: l.ort,
        kanton: l.kanton,
        telefon: l.telefon,
        website: l.website,
        googleBewertung: l.googleBewertung != null ? String(l.googleBewertung) : null,
        googleBewertungen: l.googleBewertungen,
        lat: l.lat != null ? String(l.lat) : null,
        lng: l.lng != null ? String(l.lng) : null,
        suchbegriff: params.suchbegriff,
      }))
    )
    .onConflictDoUpdate({
      target: crmLeads.googlePlaceId,
      set: {
        name: sql`excluded.name`,
        googleKategorie: sql`excluded.google_kategorie`,
        adresse: sql`excluded.adresse`,
        plz: sql`excluded.plz`,
        ort: sql`excluded.ort`,
        kanton: sql`excluded.kanton`,
        telefon: sql`excluded.telefon`,
        website: sql`excluded.website`,
        googleBewertung: sql`excluded.google_bewertung`,
        googleBewertungen: sql`excluded.google_bewertungen`,
        aktualisiertAm: sql`now()`,
      },
    });

  revalidatePath("/admin/crm");
  revalidatePath("/admin/crm/leads");
  return { ok: true, neu: params.leads.length - vorher.length, aktualisiert: vorher.length };
}

export async function setzeLeadStatus(id: string, status: string) {
  await requireAdmin();
  if (!istCrmStatus(status)) return;
  await db
    .update(crmLeads)
    .set({
      status,
      // Jeder Statuswechsel ausser zurueck auf "neu" ist ein Kontakt.
      ...(status !== "neu" ? { letzterKontaktAm: new Date() } : {}),
      aktualisiertAm: new Date(),
    })
    .where(eq(crmLeads.id, id));
  revalidatePath("/admin/crm");
  revalidatePath("/admin/crm/leads");
}

export async function speichereLeadAngaben(
  id: string,
  angaben: { notiz: string }
) {
  await requireAdmin();
  const leer = (s: string) => (s.trim() ? s.trim() : null);
  await db
    .update(crmLeads)
    .set({
      notiz: leer(angaben.notiz),
      aktualisiertAm: new Date(),
    })
    .where(eq(crmLeads.id, id));
  revalidatePath("/admin/crm/leads");
}

export type FirmaAngaben = {
  name: string;
  segment: string;
  adresse: string;
  plz: string;
  ort: string;
  kanton: string;
  telefon: string;
  website: string;
  notiz: string;
};

// Firma von Hand anlegen (wie Bau-XaaS).
export async function legeFirmaAn(
  angaben: FirmaAngaben
): Promise<{ ok: true; id: string } | { ok: false; fehler: string }> {
  await requireAdmin();
  const leer = (s: string) => (s.trim() ? s.trim() : null);
  const name = angaben.name.trim();
  if (!name) return { ok: false, fehler: "Bitte einen Firmennamen angeben." };
  let website = leer(angaben.website);
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;
  const plz = leer(angaben.plz);
  const ort = leer(angaben.ort);

  const [neu] = await db
    .insert(crmLeads)
    .values({
      googlePlaceId: `${MANUELL_PRAEFIX}${randomUUID()}`,
      name,
      segment: crmSegmentInfo(angaben.segment).key,
      adresse: leer(angaben.adresse) ?? ([plz, ort].filter(Boolean).join(" ") || null),
      plz,
      ort,
      kanton: leer(angaben.kanton)?.toUpperCase() ?? null,
      telefon: leer(angaben.telefon),
      website,
      notiz: leer(angaben.notiz),
      suchbegriff: "von Hand angelegt",
      quelle: "hand",
    })
    .returning({ id: crmLeads.id });

  revalidatePath("/admin/crm");
  revalidatePath("/admin/crm/leads");
  return { ok: true, id: neu.id };
}

export type KontaktAngaben = {
  anrede: string;
  vorname: string;
  nachname: string;
  funktion: string;
  email: string;
  telefon: string;
  mobile: string;
  werbeEinwilligung: boolean;
  notiz: string;
};

function kontaktWerte(k: KontaktAngaben) {
  const leer = (s: string) => (s.trim() ? s.trim() : null);
  return {
    anrede: leer(k.anrede),
    vorname: leer(k.vorname),
    nachname: leer(k.nachname),
    funktion: crmFunktionInfo(k.funktion).key,
    email: leer(k.email)?.toLowerCase() ?? null,
    telefon: leer(k.telefon),
    mobile: leer(k.mobile),
    werbeEinwilligung: k.werbeEinwilligung,
    notiz: leer(k.notiz),
  };
}

// id = null legt eine neue Person an, sonst wird sie ueberschrieben.
export async function speichereKontakt(
  leadId: string,
  id: string | null,
  angaben: KontaktAngaben
): Promise<{ ok: true } | { ok: false; fehler: string }> {
  await requireAdmin();
  const werte = kontaktWerte(angaben);
  if (!werte.vorname && !werte.nachname && !werte.email) {
    return { ok: false, fehler: "Bitte mindestens Name oder E-Mail angeben." };
  }
  if (id) {
    await db
      .update(crmKontakte)
      .set({ ...werte, aktualisiertAm: new Date() })
      .where(and(eq(crmKontakte.id, id), eq(crmKontakte.leadId, leadId)));
  } else {
    await db.insert(crmKontakte).values({ leadId, ...werte });
  }
  revalidatePath("/admin/crm/leads");
  return { ok: true };
}

export async function loescheKontakt(id: string) {
  await requireAdmin();
  await db.delete(crmKontakte).where(eq(crmKontakte.id, id));
  revalidatePath("/admin/crm/leads");
}

export async function loescheLead(id: string) {
  await requireAdmin();
  await db.delete(crmLeads).where(eq(crmLeads.id, id));
  revalidatePath("/admin/crm");
  revalidatePath("/admin/crm/leads");
}

// E-Mail-Adressen von den Webseiten der Firmen holen (Nutzer 2026-11-10).
// Gefundene Adressen werden als Ansprechpersonen mit quelle "webseite"
// angelegt; schon vorhandene Adressen der Firma bleiben unberuehrt. Hoechstens
// 10 Firmen je Aufruf, 4 gleichzeitig -- der Knopf ruft in Runden auf.
const MAX_JE_AUFRUF = 10;
const MAX_ADRESSEN_JE_FIRMA = 5;

export type EmailHolErgebnis = { id: string; name: string; neu: number; text: string };

export async function holeEmails(leadIds: string[]): Promise<EmailHolErgebnis[]> {
  await requireAdmin();
  const ids = [...new Set(leadIds)].slice(0, MAX_JE_AUFRUF);
  if (ids.length === 0) return [];
  const leads = await db
    .select({ id: crmLeads.id, name: crmLeads.name, website: crmLeads.website })
    .from(crmLeads)
    .where(inArray(crmLeads.id, ids));
  const vorhandene = await db
    .select({ leadId: crmKontakte.leadId, email: crmKontakte.email, quelle: crmKontakte.quelle })
    .from(crmKontakte)
    .where(inArray(crmKontakte.leadId, ids));

  const ergebnisse: EmailHolErgebnis[] = [];
  const warteschlange = [...leads];
  async function arbeite() {
    for (let l = warteschlange.shift(); l; l = warteschlange.shift()) {
      ergebnisse.push(await holeEmailsFuer(l, vorhandene));
    }
  }
  await Promise.all(Array.from({ length: 4 }, arbeite));

  revalidatePath("/admin/crm");
  revalidatePath("/admin/crm/leads");
  return ergebnisse;
}

async function holeEmailsFuer(
  l: { id: string; name: string; website: string | null },
  vorhandene: { leadId: string; email: string | null; quelle: string }[],
): Promise<EmailHolErgebnis> {
  let text: string;
  let neu = 0;
  if (!l.website) {
    text = "keine Webseite";
  } else {
    const r = await sucheEmailsAufWebseite(l.website);
    if (!r.ok) {
      text = r.fehler;
    } else {
      const schon = new Set(vorhandene.filter((v) => v.leadId === l.id && v.email).map((v) => v.email!.toLowerCase()));
      // Hoechstens 5 von der Webseite je Firma, auch ueber mehrere Durchgaenge.
      const bisher = vorhandene.filter((v) => v.leadId === l.id && v.quelle === "webseite").length;
      const neue = r.emails.filter((e) => !schon.has(e)).slice(0, Math.max(0, MAX_ADRESSEN_JE_FIRMA - bisher));
      if (neue.length) {
        await db.insert(crmKontakte).values(
          neue.map((email) => {
            const name = istAllgemeinesPostfach(email) ? null : nameAusEmail(email);
            return {
              leadId: l.id,
              vorname: name?.vorname ?? null,
              nachname: name?.nachname ?? null,
              funktion: istAllgemeinesPostfach(email) ? "sekretariat" : "sonstige",
              email,
              quelle: "webseite",
              notiz: `Von der Webseite gelesen am ${new Date().toLocaleDateString("de-CH")}`,
            };
          }),
        );
      }
      neu = neue.length;
      text =
        r.emails.length === 0
          ? `keine Adresse gefunden (${r.seiten} ${r.seiten === 1 ? "Seite" : "Seiten"} gelesen)`
          : neu === 0
            ? `${r.emails.length} gefunden, alle schon erfasst`
            : `${neu} neu übernommen`;
    }
  }
  await db.update(crmLeads).set({ emailsGesuchtAm: new Date(), emailsSuche: text }).where(eq(crmLeads.id, l.id));
  return { id: l.id, name: l.name, neu, text };
}

export async function setzeAnfrageStatus(id: string, status: "offen" | "bearbeitet") {
  await requireAdmin();
  await db.update(crmAnfragen).set({ status }).where(eq(crmAnfragen.id, id));
  revalidatePath("/admin/crm");
  revalidatePath("/admin/crm/anfragen");
}

"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { crmKampagnen, crmNeuigkeiten } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { abmeldeUrl } from "@/lib/abmelde-token";
import { CH_KANTONE, CRM_SEGMENTE } from "@/lib/crm";
import { KAMPAGNEN_STATUS, mailBanner } from "@/lib/kampagnen";
import {
  fuehreKampagnenRundeAus,
  KAMPAGNEN_ABSENDER,
  KAMPAGNEN_SCHLUESSEL,
  ladeErinnerungsZusatz,
  mailFuer,
  sperreEmail,
  type RundenErgebnis,
} from "@/lib/kampagnen-versand";
import { sendeMail } from "@/lib/mail";
import { testAdressen } from "@/lib/kampagnen-test";

export type KampagnenAngaben = {
  name: string;
  segment: string;
  kanton: string;
  auchOhneEinwilligung: boolean;
  betreff: string;
  text: string;
  erinnerungBetreff: string;
  erinnerungText: string;
  erinnerungNachTagen: number;
  tageslimit: number;
  banner: string;
  erinnerungBanner: string;
  neuigkeitenInErstmail: boolean;
};

type Antwort = { ok: true; id?: string } | { ok: false; fehler: string };

function werte(a: KampagnenAngaben) {
  const leer = (s: string) => (s.trim() ? s.trim() : null);
  return {
    name: a.name.trim(),
    segment: CRM_SEGMENTE.some((s) => s.key === a.segment) ? a.segment : null,
    kanton: (CH_KANTONE as readonly string[]).includes(a.kanton) ? a.kanton : null,
    auchOhneEinwilligung: a.auchOhneEinwilligung,
    betreff: a.betreff.trim(),
    text: a.text.trim(),
    erinnerungBetreff: leer(a.erinnerungBetreff),
    erinnerungText: leer(a.erinnerungText),
    erinnerungNachTagen: Math.min(60, Math.max(2, Math.round(a.erinnerungNachTagen) || 7)),
    tageslimit: Math.min(100, Math.max(1, Math.round(a.tageslimit) || 20)),
    banner: mailBanner(a.banner)?.key ?? null,
    erinnerungBanner: mailBanner(a.erinnerungBanner)?.key ?? null,
    neuigkeitenInErstmail: a.neuigkeitenInErstmail === true,
  };
}

export async function speichereKampagne(id: string | null, a: KampagnenAngaben): Promise<Antwort> {
  await requireAdmin();
  const w = werte(a);
  if (!w.name || !w.betreff || !w.text) return { ok: false, fehler: "Name, Betreff und Text sind nötig." };
  if (!!w.erinnerungBetreff !== !!w.erinnerungText)
    return { ok: false, fehler: "Für die Erinnerung braucht es Betreff und Text – oder beides leer lassen." };
  if (id) {
    await db.update(crmKampagnen).set({ ...w, aktualisiertAm: new Date() }).where(eq(crmKampagnen.id, id));
  } else {
    const [neu] = await db.insert(crmKampagnen).values(w).returning({ id: crmKampagnen.id });
    id = neu.id;
  }
  revalidatePath("/admin/crm/kampagnen");
  return { ok: true, id };
}

export async function setzeKampagnenStatus(id: string, status: string): Promise<Antwort> {
  await requireAdmin();
  if (!KAMPAGNEN_STATUS.some((s) => s.key === status)) return { ok: false, fehler: "Unbekannter Status." };
  if (status === "aktiv" && !abmeldeUrl("test@example.ch"))
    return { ok: false, fehler: "Abmeldelink nicht möglich: ABMELDE_SECRET (mind. 32 Zeichen) fehlt in Vercel." };
  await db.update(crmKampagnen).set({ status, aktualisiertAm: new Date() }).where(eq(crmKampagnen.id, id));
  revalidatePath("/admin/crm/kampagnen");
  return { ok: true };
}

export async function loescheKampagne(id: string): Promise<Antwort> {
  await requireAdmin();
  const [k] = await db.select({ status: crmKampagnen.status }).from(crmKampagnen).where(eq(crmKampagnen.id, id));
  if (!k) return { ok: false, fehler: "Nicht gefunden." };
  if (k.status !== "entwurf") return { ok: false, fehler: "Nur Entwürfe lassen sich löschen – sonst „Beendet“ wählen." };
  await db.delete(crmKampagnen).where(eq(crmKampagnen.id, id));
  revalidatePath("/admin/crm/kampagnen");
  return { ok: true };
}

// Testempfänger: KAMPAGNEN_TESTEMPFAENGER, sonst ANFRAGE_EMPFAENGER (kommagetrennt).
// Die erste Adresse bekommt die Mail mit Beispiel-Person und -Firma, alle
// weiteren ohne Name, Firma und Ort -- so sieht man auch den Ersatztext.
// (Bewusst nicht exportiert: aus einer "use server"-Datei wäre es eine
// öffentlich aufrufbare Server-Action.)
function testEmpfaenger(): { an: string; mitDaten: boolean }[] {
  return testAdressen().map((an, i) => ({ an, mitDaten: i === 0 }));
}

// Testmails werden nicht protokolliert und zählen nicht zum Tageslimit.
export async function sendeTestmail(id: string, schritt: 1 | 2): Promise<Antwort> {
  await requireAdmin();
  const [k] = await db.select().from(crmKampagnen).where(eq(crmKampagnen.id, id));
  if (!k) return { ok: false, fehler: "Nicht gefunden." };
  if (schritt === 2 && !k.erinnerungText) return { ok: false, fehler: "Keine Erinnerung erfasst." };
  const empfaenger = testEmpfaenger();
  if (empfaenger.length === 0) return { ok: false, fehler: "Keine Testadresse: KAMPAGNEN_TESTEMPFAENGER oder ANFRAGE_EMPFAENGER in Vercel setzen." };
  const segment = k.segment ?? "sonstiges";
  const zusatz = schritt === 2 || k.neuigkeitenInErstmail ? await ladeErinnerungsZusatz() : null;
  const fehler: string[] = [];
  for (const t of empfaenger) {
    const abmelde = abmeldeUrl(t.an);
    if (!abmelde) return { ok: false, fehler: "ABMELDE_SECRET (mind. 32 Zeichen) fehlt in Vercel." };
    const mail = mailFuer(
      k,
      {
        schritt,
        lead: t.mitDaten
          ? { id: "test", name: "Muster Handwerk AG", ort: "Olten", kanton: "SO", segment, status: "neu" }
          : { id: "test", name: "", ort: null, kanton: null, segment, status: "neu" },
        kontakt: t.mitDaten
          ? { id: "test", leadId: "test", anrede: "Frau", vorname: "Anna", nachname: "Muster", funktion: "inhaber", email: t.an, werbeEinwilligung: true }
          : { id: "test", leadId: "test", anrede: null, vorname: null, nachname: null, funktion: "sonstige", email: t.an, werbeEinwilligung: true },
      },
      abmelde,
      zusatz,
    );
    const r = await sendeMail({
      an: t.an,
      betreff: `[Test${t.mitDaten ? "" : " ohne Name/Firma"}] ${mail.betreff}`,
      text: mail.text,
      html: mail.html,
      von: KAMPAGNEN_ABSENDER,
      schluessel: KAMPAGNEN_SCHLUESSEL,
    });
    if (!r.ok) fehler.push(`${t.an}: ${r.grund}`);
  }
  return fehler.length === 0
    ? { ok: true }
    : { ok: false, fehler: `Versand fehlgeschlagen (${fehler.join("; ")}). Darf der Resend-Schlüssel von dieser Domain senden (RESEND_KAMPAGNEN_API_KEY)?` };
}

export async function sendeRundeJetzt(id: string): Promise<{ ok: true; ergebnis: RundenErgebnis } | { ok: false; fehler: string }> {
  await requireAdmin();
  const ergebnis = await fuehreKampagnenRundeAus({ kampagneId: id });
  revalidatePath("/admin/crm/kampagnen");
  revalidatePath("/admin/crm/leads");
  if (ergebnis.length === 0) return { ok: false, fehler: "Die Kampagne läuft nicht – zuerst starten." };
  return { ok: true, ergebnis };
}

export async function speichereNeuigkeit(n: { titel: string; text: string; link: string }): Promise<Antwort> {
  await requireAdmin();
  const titel = n.titel.trim();
  const text = n.text.trim();
  const link = n.link.trim();
  if (!titel || !text) return { ok: false, fehler: "Titel und Text sind nötig." };
  if (link && !/^https:\/\//.test(link)) return { ok: false, fehler: "Der Link muss mit https:// beginnen." };
  await db.insert(crmNeuigkeiten).values({ titel: titel.slice(0, 120), text: text.slice(0, 400), link: link || null });
  revalidatePath("/admin/crm/kampagnen");
  return { ok: true };
}

export async function loescheNeuigkeit(id: string): Promise<Antwort> {
  await requireAdmin();
  await db.delete(crmNeuigkeiten).where(eq(crmNeuigkeiten.id, id));
  revalidatePath("/admin/crm/kampagnen");
  return { ok: true };
}

export async function sperreAdresse(email: string): Promise<Antwort> {
  await requireAdmin();
  if (!email.includes("@")) return { ok: false, fehler: "Bitte eine E-Mail-Adresse eingeben." };
  await sperreEmail(email, "von_hand");
  revalidatePath("/admin/crm/kampagnen");
  return { ok: true };
}

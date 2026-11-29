import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db, dbVorhanden } from "@/db";
import { crmAnfragen, crmKontakte, crmLeads } from "@/db/schema";
import { BRANCHEN } from "@/lib/branchen";
import { LOESUNGEN } from "@/lib/loesungen";
import { ANFRAGE_PRAEFIX } from "@/lib/crm";
import { SITE } from "@/lib/site";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

function text(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function teileName(name: string): { vorname: string | null; nachname: string | null } {
  const teile = name.split(/\s+/).filter(Boolean);
  if (teile.length < 2) return { vorname: null, nachname: name || null };
  return { vorname: teile.slice(0, -1).join(" "), nachname: teile[teile.length - 1] };
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ fehler: "Ungültige Herkunft." }, { status: 403 });
  }
  const roh = await req.text();
  if (roh.length > 12_000) return NextResponse.json({ fehler: "Anfrage zu gross." }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(roh);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return NextResponse.json({ fehler: "Ungültige Daten." }, { status: 400 });
  }

  // Honigtopf: Bots füllen das versteckte Feld – still annehmen, nichts speichern
  if (text(body.website, 200)) return NextResponse.json({ ok: true });

  const firma = text(body.firma, 120);
  const name = text(body.name, 120);
  const email = text(body.email, 160).toLowerCase();
  if (!firma || !name || !EMAIL_RE.test(email)) {
    return NextResponse.json({ fehler: "Bitte Firma, Name und eine gültige E-Mail angeben." }, { status: 400 });
  }

  const brancheSlug = text(body.branche, 60);
  const brancheBekannt = BRANCHEN.find((b) => b.slug === brancheSlug);
  const branche = brancheBekannt?.name ?? (brancheSlug === "andere" ? text(body.andereBranche, 80) || "Andere" : "");
  const loesungen = Array.isArray(body.loesungen)
    ? body.loesungen.filter((s): s is string => typeof s === "string" && LOESUNGEN.some((l) => l.slug === s)).slice(0, 12)
    : [];

  const h = (body.herkunft && typeof body.herkunft === "object" ? body.herkunft : {}) as Record<string, unknown>;
  const herkunft = {
    kanal: text(h.kanal, 40) || "unbekannt",
    quelle: text(h.quelle, 120) || null,
    kampagne: text(h.kampagne, 120) || null,
    landing: text(h.landing, 200) || null,
  };

  const a = {
    firma,
    name,
    email,
    telefon: text(body.telefon, 40) || null,
    ort: text(body.ort, 80) || null,
    groesse: text(body.groesse, 40) || null,
    zeitrahmen: text(body.zeitrahmen, 40) || null,
    beschreibung: text(body.beschreibung, 3000) || null,
    branche: branche || null,
    segment: brancheBekannt?.slug ?? "sonstiges",
    loesungen,
    werbeEinwilligung: body.einwilligung === true,
    ...herkunft,
  };

  let leadId: string | null = null;
  if (dbVorhanden()) {
    try {
      leadId = await speichere(a);
    } catch (err) {
      console.error("anfrage: speichern fehlgeschlagen", err);
      return NextResponse.json({ fehler: "Speichern fehlgeschlagen. Bitte versuchen Sie es später oder schreiben Sie uns direkt." }, { status: 500 });
    }
  } else {
    console.log("anfrage (ohne DATABASE_URL, nur geloggt):", JSON.stringify(a));
  }

  await benachrichtige(a, leadId).catch((err) => console.error("anfrage: Benachrichtigung fehlgeschlagen", err));
  return NextResponse.json({ ok: true });
}

type Anfrage = {
  firma: string; name: string; email: string; telefon: string | null; ort: string | null; groesse: string | null;
  zeitrahmen: string | null; beschreibung: string | null; branche: string | null; segment: string; loesungen: string[];
  werbeEinwilligung: boolean; kanal: string; quelle: string | null; kampagne: string | null; landing: string | null;
};

// Firma: bestehende per Kontakt-E-Mail oder gleichem Namen wiederverwenden
// (z. B. schon per Google importiert), sonst neu mit Vorsatz "anfrage_".
// Kontakt: gleiche E-Mail in derselben Firma wird aufgefrischt.
async function speichere(a: Anfrage): Promise<string> {
  return db.transaction(async (tx) => {
    const [perEmail] = await tx
      .select({ leadId: crmKontakte.leadId })
      .from(crmKontakte)
      .where(sql`lower(${crmKontakte.email}) = ${a.email}`)
      .limit(1);
    const [perName] = perEmail
      ? [undefined]
      : await tx.select({ id: crmLeads.id }).from(crmLeads).where(sql`lower(${crmLeads.name}) = ${a.firma.toLowerCase()}`).limit(1);
    let leadId = perEmail?.leadId ?? perName?.id ?? null;

    if (leadId) {
      // Status nur nach vorne schieben, wenn die Firma noch am Anfang steht.
      await tx
        .update(crmLeads)
        .set({
          status: sql`case when ${crmLeads.status} in ('neu','kontaktiert','nachfassen') then 'mockup_angefragt' else ${crmLeads.status} end`,
          ort: sql`coalesce(${crmLeads.ort}, ${a.ort})`,
          groesse: sql`coalesce(${crmLeads.groesse}, ${a.groesse})`,
          letzterKontaktAm: new Date(),
          aktualisiertAm: new Date(),
        })
        .where(eq(crmLeads.id, leadId));
    } else {
      const [neu] = await tx
        .insert(crmLeads)
        .values({
          googlePlaceId: `${ANFRAGE_PRAEFIX}${randomUUID()}`,
          name: a.firma,
          segment: a.segment,
          ort: a.ort,
          telefon: a.telefon,
          groesse: a.groesse,
          status: "mockup_angefragt",
          quelle: "anfrage",
          suchbegriff: "Anfrage Webseite",
          herkunftKanal: a.kanal,
          herkunftQuelle: a.quelle,
          herkunftKampagne: a.kampagne,
          letzterKontaktAm: new Date(),
        })
        .returning({ id: crmLeads.id });
      leadId = neu.id;
    }

    const { vorname, nachname } = teileName(a.name);
    const [vorhanden] = await tx
      .select({ id: crmKontakte.id })
      .from(crmKontakte)
      .where(and(eq(crmKontakte.leadId, leadId), sql`lower(${crmKontakte.email}) = ${a.email}`))
      .limit(1);
    let kontaktId: string;
    if (vorhanden) {
      await tx
        .update(crmKontakte)
        .set({
          vorname,
          nachname,
          telefon: sql`coalesce(${a.telefon}, ${crmKontakte.telefon})`,
          // Einwilligung nur dazu, nie still wegnehmen
          ...(a.werbeEinwilligung ? { werbeEinwilligung: true } : {}),
          aktualisiertAm: new Date(),
        })
        .where(eq(crmKontakte.id, vorhanden.id));
      kontaktId = vorhanden.id;
    } else {
      const [k] = await tx
        .insert(crmKontakte)
        .values({
          leadId,
          vorname,
          nachname,
          funktion: "inhaber",
          email: a.email,
          telefon: a.telefon,
          werbeEinwilligung: a.werbeEinwilligung,
          quelle: "anfrage",
        })
        .returning({ id: crmKontakte.id });
      kontaktId = k.id;
    }

    await tx.insert(crmAnfragen).values({
      leadId,
      kontaktId,
      branche: a.branche,
      loesungen: a.loesungen,
      beschreibung: a.beschreibung,
      zeitrahmen: a.zeitrahmen,
      groesse: a.groesse,
      herkunftKanal: a.kanal,
      herkunftQuelle: a.quelle,
      herkunftKampagne: a.kampagne,
      landing: a.landing,
    });
    return leadId;
  });
}

async function benachrichtige(a: Anfrage, leadId: string | null) {
  const key = process.env.RESEND_API_KEY;
  const an = process.env.ANFRAGE_EMPFAENGER;
  if (!key || !an) return;
  const namen = a.loesungen.map((s) => LOESUNGEN.find((l) => l.slug === s)?.name ?? s).join(", ");
  const zeilen: [string, unknown][] = [
    ["Firma", a.firma], ["Name", a.name], ["E-Mail", a.email], ["Telefon", a.telefon], ["Ort", a.ort],
    ["Branche", a.branche], ["Grösse", a.groesse], ["Zeitrahmen", a.zeitrahmen], ["Lösungen", namen],
    ["Herkunft", [a.kanal, a.quelle, a.kampagne].filter(Boolean).join(" / ")], ["Beschreibung", a.beschreibung],
  ];
  const link = leadId ? `<p><a href="${SITE.url}/admin/crm/leads?lead=${leadId}">Im CRM öffnen</a></p>` : "";
  const html = `<h2>Neue Mockup-Anfrage</h2><table>${zeilen
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#555;vertical-align:top">${k}</td><td>${escape(String(v)).replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>${link}`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ANFRAGE_ABSENDER ?? "IT-PRESENTS <hallo@it-presents.ch>",
      to: an.split(",").map((s) => s.trim()),
      reply_to: a.email,
      subject: `Neue Anfrage: ${a.firma} (${a.branche ?? "Branche offen"})`,
      html,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

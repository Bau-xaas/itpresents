import Link from "next/link";
import { desc, eq, gte } from "drizzle-orm";
import { ArrowRight, Plus } from "lucide-react";
import { db } from "@/db";
import { crmAnfragen, crmLeads, crmPlacesAbrufe } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import {
  AKTIVE_STATUS,
  CRM_STATUS,
  GEWONNENE_STATUS,
  PLACES_GRATIS_PRO_MONAT,
  QUELLE_LABEL,
  conversionProzent,
  crmSegmentInfo,
  crmStatusInfo,
} from "@/lib/crm";
import { placesSchluesselVorhanden } from "@/lib/google-places";
import { ladeAuslaufHinweise } from "@/lib/kampagnen-versand";

export const dynamic = "force-dynamic";

// CRM-Übersicht nach dem Vorbild Bau-XaaS: oben die Zahlen, darunter
// Anfragen, Pipeline, Branchen und die zuletzt erfassten Firmen.
export default async function CrmDashboard() {
  await requireAdmin();

  const monatsbeginn = new Date();
  monatsbeginn.setDate(1);
  monatsbeginn.setHours(0, 0, 0, 0);

  let daten;
  try {
    daten = await Promise.all([
      db
        .select({
          id: crmLeads.id,
          name: crmLeads.name,
          status: crmLeads.status,
          segment: crmLeads.segment,
          ort: crmLeads.ort,
          quelle: crmLeads.quelle,
          herkunftKanal: crmLeads.herkunftKanal,
          importiertAm: crmLeads.importiertAm,
        })
        .from(crmLeads)
        .orderBy(desc(crmLeads.importiertAm)),
      db.select({ id: crmPlacesAbrufe.id }).from(crmPlacesAbrufe).where(gte(crmPlacesAbrufe.createdAt, monatsbeginn)),
      db
        .select({
          id: crmAnfragen.id,
          leadId: crmAnfragen.leadId,
          firma: crmLeads.name,
          branche: crmAnfragen.branche,
          loesungen: crmAnfragen.loesungen,
          status: crmAnfragen.status,
          createdAt: crmAnfragen.createdAt,
        })
        .from(crmAnfragen)
        .innerJoin(crmLeads, eq(crmLeads.id, crmAnfragen.leadId))
        .orderBy(desc(crmAnfragen.createdAt)),
      ladeAuslaufHinweise().catch((err) => {
        console.error("crm: Auslauf-Hinweise nicht geladen", err);
        return [];
      }),
    ]);
  } catch (err) {
    console.error("crm: Datenbank nicht erreichbar", err);
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-2xl font-bold">CRM</h1>
        <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          Die Datenbank ist nicht erreichbar. <code>DATABASE_URL</code> setzen und <code>db/001-crm.sql</code> in Supabase
          ausführen.
        </p>
      </div>
    );
  }
  const [leads, abrufe, anfragen, auslaufHinweise] = daten;

  const heute = new Date();
  heute.setHours(0, 0, 0, 0);
  const neuHeute = leads.filter((l) => l.importiertAm >= heute).length;
  const aktiv = leads.filter((l) => (AKTIVE_STATUS as string[]).includes(l.status)).length;
  const gewonnen = leads.filter((l) => (GEWONNENE_STATUS as string[]).includes(l.status)).length;
  const offeneAnfragen = anfragen.filter((a) => a.status === "offen").length;
  const proStatus = CRM_STATUS.map((s) => ({ ...s, anzahl: leads.filter((l) => l.status === s.key).length }));

  const proBranche = new Map<string, number>();
  for (const l of leads) proBranche.set(l.segment, (proBranche.get(l.segment) ?? 0) + 1);
  const branchen = [...proBranche.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  const proKanal = new Map<string, number>();
  for (const l of leads.filter((x) => x.quelle === "anfrage")) {
    const k = l.herkunftKanal ?? "unbekannt";
    proKanal.set(k, (proKanal.get(k) ?? 0) + 1);
  }

  const kacheln = [
    { label: "Offene Anfragen", wert: String(offeneAnfragen), unter: `${anfragen.length} insgesamt`, href: "/admin/crm/anfragen" },
    { label: "Leads gesamt", wert: String(leads.length), unter: `+${neuHeute} heute`, href: "/admin/crm/leads" },
    { label: "In Bearbeitung", wert: String(aktiv), unter: "kontaktiert bis Analyse", href: "/admin/crm/leads" },
    { label: "Conversion", wert: `${conversionProzent(leads.length, gewonnen)} %`, unter: `${gewonnen} Projekte / Partner`, href: "/admin/crm/leads?status=projekt" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      {auslaufHinweise.length > 0 && (
        <div className="mb-6 flex flex-col gap-2">
          {auslaufHinweise.map((h) => (
            <div
              key={h.id}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm ${
                h.zustand === "leer" ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-900"
              }`}
            >
              <span>
                <strong>Kampagne „{h.name}“:</strong> {h.text}
              </span>
              <span className="flex gap-3 text-xs font-medium">
                <Link href="/admin/crm/import" className="underline">Leads nachladen</Link>
                <Link href="/admin/crm/kampagnen" className="underline">Kampagnen</Link>
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">CRM</h1>
          <p className="text-sm text-muted-foreground">KMU aus allen Branchen gewinnen – von der Anfrage bis zur Partnerschaft</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/crm/leads?email=ohne" className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-accent">
            Ohne E-Mail
          </Link>
          <Link href="/admin/crm/kampagnen" className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-accent">
            Kampagnen
          </Link>
          <Link href="/admin/crm/import" className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <Plus className="h-4 w-4" />
            Leads importieren
          </Link>
        </div>
      </div>

      {!placesSchluesselVorhanden() && (
        <p className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-800">
          Der Google-Schlüssel fehlt noch: <code>GOOGLE_PLACES_API_KEY</code> in Vercel setzen, dann funktioniert der Import.
        </p>
      )}

      <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kacheln.map((k) => (
          <Link key={k.label} href={k.href} className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:border-accent">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-3xl font-light">{k.wert}</p>
            <p className="mt-1 text-xs text-muted-foreground">{k.unter}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium">Neueste Anfragen über die Webseite</h2>
            <Link href="/admin/crm/anfragen" className="text-xs text-accent hover:underline">Alle ansehen →</Link>
          </div>
          {anfragen.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Anfragen aus dem Konfigurator.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {anfragen.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <Link href={`/admin/crm/leads?lead=${a.leadId}`} className="flex items-center justify-between gap-3 py-2 hover:text-accent">
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{a.firma}</span>
                      <span className="text-xs text-muted-foreground">
                        {a.branche ?? "Branche offen"} · {a.loesungen.length} Lösung{a.loesungen.length === 1 ? "" : "en"} ·{" "}
                        {a.createdAt.toLocaleDateString("de-CH", { timeZone: "Europe/Zurich" })}
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${a.status === "offen" ? "bg-cyan-50 text-cyan-800" : "bg-secondary text-muted-foreground"}`}>
                      {a.status === "offen" ? "offen" : "bearbeitet"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium">Pipeline</h2>
            <Link href="/admin/crm/leads" className="text-xs text-accent hover:underline">Alle ansehen →</Link>
          </div>
          <ul className="flex flex-col gap-2">
            {proStatus.map((s) => (
              <li key={s.key}>
                <Link href={`/admin/crm/leads?status=${s.key}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-secondary">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.farbe}`}>{s.label}</span>
                  <span className="text-sm">{s.anzahl}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-medium">Branchen im CRM</h2>
          {branchen.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Firmen.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {branchen.map(([slug, n]) => (
                <li key={slug} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate">{crmSegmentInfo(slug).label}</span>
                  <span className="flex items-center gap-2">
                    <span className="h-2 rounded-full bg-accent" style={{ width: `${Math.max(8, (n / branchen[0][1]) * 120)}px` }} />
                    <span className="w-8 text-right">{n}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {proKanal.size > 0 && (
            <>
              <h3 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Anfragen nach Kanal</h3>
              <p className="text-sm text-muted-foreground">
                {[...proKanal.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}: ${n}`).join(" · ")}
              </p>
            </>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium">Zuletzt erfasst</h2>
            <Link href="/admin/crm/import" className="text-xs text-accent hover:underline">Importieren →</Link>
          </div>
          {leads.length === 0 ? (
            <p className="text-sm text-muted-foreground">Noch keine Leads. Starte mit dem ersten Import oder warte auf Anfragen.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {leads.slice(0, 8).map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/crm/leads?lead=${l.id}`} className="flex items-center justify-between gap-3 py-2 hover:text-accent">
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{l.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {crmSegmentInfo(l.segment).label}
                        {l.ort ? ` · ${l.ort}` : ""} · {QUELLE_LABEL[l.quelle] ?? l.quelle} ·{" "}
                        {l.importiertAm.toLocaleDateString("de-CH", { timeZone: "Europe/Zurich" })}
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${crmStatusInfo(l.status).farbe}`}>
                      {crmStatusInfo(l.status).label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="mt-8 text-xs text-muted-foreground">
        Google-Abfragen diesen Monat: {abrufe.length} von rund {PLACES_GRATIS_PRO_MONAT.toLocaleString("de-CH")} gratis (je
        Abfrage bis 20 Firmen).{" "}
        <Link href="/admin/crm/leads" className="inline-flex items-center gap-1 text-accent hover:underline">
          Zur Liste <ArrowRight className="h-3 w-3" />
        </Link>
      </p>
    </div>
  );
}

import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { crmAnfragen, crmKontakte, crmLeads } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { crmStatusInfo } from "@/lib/crm";
import { LOESUNGEN } from "@/lib/loesungen";
import { setzeAnfrageStatus } from "../actions";

export const dynamic = "force-dynamic";

export default async function AnfragenSeite({ searchParams }: { searchParams: Promise<{ alle?: string }> }) {
  await requireAdmin();
  const { alle } = await searchParams;
  const zeilen = await db
    .select({
      id: crmAnfragen.id,
      leadId: crmAnfragen.leadId,
      firma: crmLeads.name,
      leadStatus: crmLeads.status,
      ort: crmLeads.ort,
      branche: crmAnfragen.branche,
      loesungen: crmAnfragen.loesungen,
      beschreibung: crmAnfragen.beschreibung,
      zeitrahmen: crmAnfragen.zeitrahmen,
      groesse: crmAnfragen.groesse,
      kanal: crmAnfragen.herkunftKanal,
      quelle: crmAnfragen.herkunftQuelle,
      kampagne: crmAnfragen.herkunftKampagne,
      status: crmAnfragen.status,
      createdAt: crmAnfragen.createdAt,
      vorname: crmKontakte.vorname,
      nachname: crmKontakte.nachname,
      email: crmKontakte.email,
      telefon: crmKontakte.telefon,
    })
    .from(crmAnfragen)
    .innerJoin(crmLeads, eq(crmLeads.id, crmAnfragen.leadId))
    .leftJoin(crmKontakte, eq(crmKontakte.id, crmAnfragen.kontaktId))
    .orderBy(desc(crmAnfragen.createdAt));
  const liste = alle ? zeilen : zeilen.filter((z) => z.status === "offen");

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Anfragen</h1>
          <p className="text-sm text-muted-foreground">Mockup-Anfragen aus dem Konfigurator der Webseite</p>
        </div>
        <Link href={alle ? "/admin/crm/anfragen" : "/admin/crm/anfragen?alle=1"} className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:border-accent">
          {alle ? "Nur offene" : `Alle zeigen (${zeilen.length})`}
        </Link>
      </div>

      {liste.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">Keine {alle ? "" : "offenen "}Anfragen.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {liste.map((a) => {
            const name = [a.vorname, a.nachname].filter(Boolean).join(" ");
            const umschalten = setzeAnfrageStatus.bind(null, a.id, a.status === "offen" ? "bearbeitet" : "offen");
            return (
              <li key={a.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/admin/crm/leads?lead=${a.leadId}`} className="font-display text-lg font-bold hover:text-accent">
                      {a.firma}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {[a.branche, a.ort, a.groesse, a.zeitrahmen].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${crmStatusInfo(a.leadStatus).farbe}`}>{crmStatusInfo(a.leadStatus).label}</span>
                    <form action={umschalten}>
                      <button type="submit" className={`rounded-full px-3 py-1 text-xs font-semibold ${a.status === "offen" ? "bg-primary text-primary-foreground" : "border border-border"}`}>
                        {a.status === "offen" ? "Als bearbeitet markieren" : "Wieder öffnen"}
                      </button>
                    </form>
                  </div>
                </div>
                <p className="mt-3 text-sm">
                  {name || "—"}
                  {a.email && (
                    <>
                      {" · "}
                      <a href={`mailto:${a.email}`} className="text-accent hover:underline">{a.email}</a>
                    </>
                  )}
                  {a.telefon && (
                    <>
                      {" · "}
                      <a href={`tel:${a.telefon}`} className="text-accent hover:underline">{a.telefon}</a>
                    </>
                  )}
                </p>
                {a.loesungen.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {a.loesungen.map((s) => (
                      <span key={s} className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                        {LOESUNGEN.find((x) => x.slug === s)?.name ?? s}
                      </span>
                    ))}
                  </div>
                )}
                {a.beschreibung && <p className="mt-3 whitespace-pre-line text-sm">{a.beschreibung}</p>}
                <p className="mt-3 text-xs text-muted-foreground">
                  {a.createdAt.toLocaleString("de-CH", { timeZone: "Europe/Zurich" })}
                  {a.kanal ? ` · über ${[a.kanal, a.quelle, a.kampagne].filter(Boolean).join(" / ")}` : ""}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

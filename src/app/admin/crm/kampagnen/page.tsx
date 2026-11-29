import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { crmKampagnen, crmLeads, crmNeuigkeiten, crmSperrliste, crmVersand } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { abmeldeUrl } from "@/lib/abmelde-token";
import { auslaufText, kuenftigeErstmails, STATUS_NACH_ERSTMAIL, STATUS_VOR_ERSTMAIL } from "@/lib/kampagnen";
import { crmFunktionInfo } from "@/lib/crm";
import { KAMPAGNEN_ABSENDER, auslaufFuer, ladeKampagnenDaten, neuesteArtikel, versandStatistik } from "@/lib/kampagnen-versand";
import { testAdressen } from "@/lib/kampagnen-test";
import { antwortAdresse } from "@/lib/mail";
import { SITE } from "@/lib/site";
import { KampagnenVerwaltung } from "./kampagnen-verwaltung";

export const dynamic = "force-dynamic";

// Diese Status zählen nicht als Reaktion auf eine Kampagne.
const OHNE_REAKTION = new Set([STATUS_VOR_ERSTMAIL, STATUS_NACH_ERSTMAIL, "nachfassen", "kein_interesse"]);

export default async function KampagnenPage() {
  await requireAdmin();
  const [kampagnen, daten, protokoll, [sperre], neuigkeiten] = await Promise.all([
    db.select().from(crmKampagnen).orderBy(desc(crmKampagnen.createdAt)),
    ladeKampagnenDaten(),
    db
      .select({
        id: crmVersand.id,
        kampagne: crmKampagnen.name,
        leadId: crmVersand.leadId,
        firma: crmLeads.name,
        email: crmVersand.email,
        schritt: crmVersand.schritt,
        status: crmVersand.status,
        fehler: crmVersand.fehler,
        gesendetAm: crmVersand.gesendetAm,
      })
      .from(crmVersand)
      .innerJoin(crmKampagnen, eq(crmKampagnen.id, crmVersand.kampagneId))
      .innerJoin(crmLeads, eq(crmLeads.id, crmVersand.leadId))
      .orderBy(desc(crmVersand.gesendetAm))
      .limit(40),
    db.select({ anzahl: sql<number>`count(*)::int` }).from(crmSperrliste),
    db.select().from(crmNeuigkeiten).orderBy(desc(crmNeuigkeiten.createdAt)).limit(10),
  ]);
  const bannerSeit = new Date().getTime() - 30 * 86_400_000;
  const statistik = await versandStatistik(kampagnen.map((k) => k.id));
  const statusJeLead = new Map(daten.leads.map((l) => [l.id, l.status]));

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <Link href="/admin/crm" className="mb-6 inline-block text-xs text-muted-foreground hover:text-foreground">
        ← CRM
      </Link>
      <KampagnenVerwaltung
        absender={KAMPAGNEN_ABSENDER}
        antwortAn={antwortAdresse()}
        testAdressen={testAdressen()}
        abmeldenMoeglich={!!abmeldeUrl("test@example.ch")}
        cronEingerichtet={!!process.env.CRON_SECRET}
        gesperrt={sperre?.anzahl ?? 0}
        kampagnen={kampagnen.map((k) => {
          const s = statistik.get(k.id) ?? { erst: 0, erinnerung: 0, fehler: 0 };
          const angeschrieben = new Set(daten.versandAlle.filter((v) => v.kampagneId === k.id && v.schritt === 1).map((v) => v.leadId));
          const kuenftig = kuenftigeErstmails({ kampagne: k, ...daten });
          const auslauf = auslaufFuer(k, daten);
          return {
            id: k.id,
            name: k.name,
            segment: k.segment ?? "",
            kanton: k.kanton ?? "",
            auchOhneEinwilligung: k.auchOhneEinwilligung,
            betreff: k.betreff,
            text: k.text,
            erinnerungBetreff: k.erinnerungBetreff ?? "",
            erinnerungText: k.erinnerungText ?? "",
            erinnerungNachTagen: k.erinnerungNachTagen,
            tageslimit: k.tageslimit,
            banner: k.banner ?? "",
            erinnerungBanner: k.erinnerungBanner ?? "",
            neuigkeitenInErstmail: k.neuigkeitenInErstmail,
            status: k.status,
            offen: kuenftig.length,
            auslauf: { text: auslaufText(auslauf), zustand: auslauf.zustand },
            empfaenger: kuenftig.slice(0, 200).map((g) => ({
              leadId: g.lead.id,
              firma: g.lead.name,
              ort: g.lead.ort,
              email: g.kontakt.email ?? "",
              person:
                [g.kontakt.anrede, g.kontakt.vorname, g.kontakt.nachname].filter(Boolean).join(" ") ||
                crmFunktionInfo(g.kontakt.funktion).label,
            })),
            erst: s.erst,
            erinnerung: s.erinnerung,
            fehler: s.fehler,
            // Angeschriebene Firmen, die im CRM inzwischen weiter sind (Mockup, Analyse, Projekt …)
            reagiert: [...angeschrieben].filter((id) => {
              const st = statusJeLead.get(id);
              return st !== undefined && !OHNE_REAKTION.has(st);
            }).length,
          };
        })}
        protokoll={protokoll.map((p) => ({ ...p, gesendetAm: p.gesendetAm.toISOString() }))}
        artikel={neuesteArtikel().map((a) => ({ titel: a.titel, beschreibung: a.beschreibung, link: `${SITE.url}${a.pfad}` }))}
        neuigkeiten={neuigkeiten.map((n, i) => ({
          id: n.id,
          titel: n.titel,
          text: n.text,
          link: n.link,
          createdAt: n.createdAt.toISOString(),
          imBanner: i < 3 && n.createdAt.getTime() >= bannerSeit,
        }))}
      />
    </div>
  );
}

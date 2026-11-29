import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { crmAnfragen, crmKampagnen, crmKontakte, crmLeads, crmVersand } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { istManuellerLead } from "@/lib/crm";
import { LeadsTabelle, type AnfrageZeile, type KontaktZeile, type MailZeile } from "./leads-tabelle";

export const dynamic = "force-dynamic";

function herkunftText(kanal: string | null, quelle: string | null, kampagne: string | null): string | null {
  const teile = [kanal, quelle, kampagne].filter(Boolean);
  return teile.length ? teile.join(" / ") : null;
}

export default async function CrmLeadsPage({ searchParams }: { searchParams: Promise<{ status?: string; lead?: string; email?: string }> }) {
  await requireAdmin();
  const { status, lead, email } = await searchParams;
  const [leads, kontakte, versand, anfragen] = await Promise.all([
    db.select().from(crmLeads).orderBy(desc(crmLeads.importiertAm)),
    db.select().from(crmKontakte).orderBy(asc(crmKontakte.createdAt)),
    db
      .select({
        leadId: crmVersand.leadId,
        kampagne: crmKampagnen.name,
        schritt: crmVersand.schritt,
        status: crmVersand.status,
        email: crmVersand.email,
        gesendetAm: crmVersand.gesendetAm,
      })
      .from(crmVersand)
      .innerJoin(crmKampagnen, eq(crmKampagnen.id, crmVersand.kampagneId))
      .orderBy(asc(crmVersand.gesendetAm)),
    db.select().from(crmAnfragen).orderBy(desc(crmAnfragen.createdAt)),
  ]);
  const mailsJeLead = new Map<string, MailZeile[]>();
  for (const v of versand) {
    mailsJeLead.set(v.leadId, [
      ...(mailsJeLead.get(v.leadId) ?? []),
      { kampagne: v.kampagne, schritt: v.schritt, status: v.status, email: v.email, gesendetAm: v.gesendetAm.toISOString() },
    ]);
  }
  const anfragenJeLead = new Map<string, AnfrageZeile[]>();
  for (const a of anfragen) {
    anfragenJeLead.set(a.leadId, [
      ...(anfragenJeLead.get(a.leadId) ?? []),
      {
        datum: a.createdAt.toISOString(),
        branche: a.branche,
        loesungen: a.loesungen,
        beschreibung: a.beschreibung,
        zeitrahmen: a.zeitrahmen,
        groesse: a.groesse,
        herkunft: herkunftText(a.herkunftKanal, a.herkunftQuelle, a.herkunftKampagne),
      },
    ]);
  }
  const kontakteJeLead = new Map<string, KontaktZeile[]>();
  for (const k of kontakte) {
    const liste = kontakteJeLead.get(k.leadId) ?? [];
    liste.push({
      id: k.id,
      anrede: k.anrede,
      vorname: k.vorname,
      nachname: k.nachname,
      funktion: k.funktion,
      email: k.email,
      telefon: k.telefon,
      mobile: k.mobile,
      werbeEinwilligung: k.werbeEinwilligung,
      notiz: k.notiz,
      quelle: k.quelle,
    });
    kontakteJeLead.set(k.leadId, liste);
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/admin/crm" className="mb-6 inline-block text-xs text-muted-foreground hover:text-foreground">
        ← CRM
      </Link>
      <LeadsTabelle
        startStatus={status ?? ""}
        startEmail={email ?? ""}
        startOffen={lead ?? null}
        leads={leads.map((l) => ({
          id: l.id,
          name: l.name,
          segment: l.segment,
          googleKategorie: l.googleKategorie,
          adresse: l.adresse,
          ort: l.ort,
          kanton: l.kanton,
          telefon: l.telefon,
          website: l.website,
          googleBewertung: l.googleBewertung != null ? Number(l.googleBewertung) : null,
          googleBewertungen: l.googleBewertungen,
          kontakte: kontakteJeLead.get(l.id) ?? [],
          notiz: l.notiz,
          status: l.status,
          letzterKontaktAm: l.letzterKontaktAm?.toISOString() ?? null,
          emailsGesuchtAm: l.emailsGesuchtAm?.toISOString() ?? null,
          emailsSuche: l.emailsSuche,
          mails: mailsJeLead.get(l.id) ?? [],
          importiertAm: l.importiertAm.toISOString(),
          manuell: istManuellerLead(l.googlePlaceId),
          quelle: l.quelle,
          herkunft: herkunftText(l.herkunftKanal, l.herkunftQuelle, l.herkunftKampagne),
          anfragen: anfragenJeLead.get(l.id) ?? [],
        }))}
      />
    </div>
  );
}

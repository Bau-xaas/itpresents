"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, Globe, Mail, Phone, Plus, Smartphone, Star, Users } from "lucide-react";
import {
  CH_KANTONE,
  CRM_ANREDEN,
  CRM_FUNKTIONEN,
  CRM_SEGMENTE,
  CRM_STATUS,
  crmFunktionInfo,
  crmSegmentInfo,
  crmStatusInfo,
  QUELLE_LABEL,
  websiteKurz,
} from "@/lib/crm";
import { LOESUNGEN } from "@/lib/loesungen";
import {
  holeEmails,
  legeFirmaAn,
  loescheKontakt,
  loescheLead,
  setzeLeadStatus,
  speichereKontakt,
  speichereLeadAngaben,
  type FirmaAngaben,
  type KontaktAngaben,
} from "../actions";

export type KontaktZeile = {
  id: string;
  anrede: string | null;
  vorname: string | null;
  nachname: string | null;
  funktion: string;
  email: string | null;
  telefon: string | null;
  mobile: string | null;
  werbeEinwilligung: boolean;
  notiz: string | null;
  quelle: string;
};

export type MailZeile = {
  kampagne: string;
  schritt: number;
  status: string;
  email: string;
  gesendetAm: string;
};

export type AnfrageZeile = {
  datum: string;
  branche: string | null;
  loesungen: string[];
  beschreibung: string | null;
  zeitrahmen: string | null;
  groesse: string | null;
  herkunft: string | null;
};

export type LeadZeile = {
  id: string;
  quelle: string;
  herkunft: string | null;
  anfragen: AnfrageZeile[];
  name: string;
  segment: string;
  googleKategorie: string | null;
  adresse: string | null;
  ort: string | null;
  kanton: string | null;
  telefon: string | null;
  website: string | null;
  googleBewertung: number | null;
  googleBewertungen: number | null;
  kontakte: KontaktZeile[];
  notiz: string | null;
  status: string;
  letzterKontaktAm: string | null;
  emailsGesuchtAm: string | null;
  emailsSuche: string | null;
  mails: MailZeile[];
  importiertAm: string;
  manuell: boolean;
};

// Filter „E-Mail“ (Issue #67, Nutzer 2026-11-19: Leads ohne E-Mail gesondert
// behandeln). „ohne“ zerfaellt in zwei Faelle: Suche auf der Webseite noch
// nicht gelaufen (dann hilft „E-Mails holen“) oder gesucht ohne Treffer bzw.
// keine Webseite (dann Telefon, Kontaktformular, LinkedIn).
export const EMAIL_FILTER = [
  { key: "", label: "Alle E-Mail-Stände" },
  { key: "mit", label: "Mit E-Mail" },
  { key: "ohne", label: "Ohne E-Mail" },
  { key: "ungesucht", label: "– ohne, noch nicht gesucht" },
  { key: "nichts", label: "– ohne, nichts gefunden / keine Webseite" },
] as const;

export function emailStand(l: Pick<LeadZeile, "kontakte" | "website" | "emailsGesuchtAm">): "mit" | "ungesucht" | "nichts" {
  if (l.kontakte.some((k) => k.email?.trim())) return "mit";
  return l.website && !l.emailsGesuchtAm ? "ungesucht" : "nichts";
}

function passtEmailFilter(stand: ReturnType<typeof emailStand>, filter: string): boolean {
  if (!filter) return true;
  if (filter === "ohne") return stand !== "mit";
  return stand === filter;
}

function datum(iso: string | null): string {
  return iso ? new Date(iso).toLocaleDateString("de-CH", { timeZone: "Europe/Zurich" }) : "—";
}

export function LeadsTabelle({
  leads,
  startStatus,
  startEmail = "",
  startOffen = null,
}: {
  leads: LeadZeile[];
  startStatus: string;
  // ?email=ohne usw. (Link von der CRM-Startseite)
  startEmail?: string;
  // Von der Kampagnenseite: diese Firma aufgeklappt zeigen.
  startOffen?: string | null;
}) {
  const [status, setStatus] = useState(startStatus);
  const [segment, setSegment] = useState("");
  const [emailFilter, setEmailFilter] = useState(EMAIL_FILTER.some((f) => f.key === startEmail) ? startEmail : "");
  const [suche, setSuche] = useState("");
  const [offen, setOffen] = useState<string | null>(startOffen);
  useEffect(() => {
    if (startOffen) document.getElementById(`lead-${startOffen}`)?.scrollIntoView({ block: "center" });
  }, [startOffen]);
  const [neueFirma, setNeueFirma] = useState(false);

  const gefiltert = useMemo(() => {
    const q = suche.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (!status || l.status === status) &&
        (!segment || l.segment === segment) &&
        passtEmailFilter(emailStand(l), emailFilter) &&
        (!q ||
          [l.name, l.ort, l.kanton, l.googleKategorie, ...l.kontakte.flatMap((k) => [k.vorname, k.nachname, k.email])].some(
            (f) => f?.toLowerCase().includes(q)
          ))
    );
  }, [leads, status, segment, suche, emailFilter]);

  // Anzahl je E-Mail-Stand innerhalb der uebrigen Filter
  const emailAnzahl = useMemo(() => {
    const basis = leads.filter((l) => (!status || l.status === status) && (!segment || l.segment === segment));
    const n = { mit: 0, ungesucht: 0, nichts: 0 };
    for (const l of basis) n[emailStand(l)]++;
    return { "": basis.length, mit: n.mit, ohne: n.ungesucht + n.nichts, ungesucht: n.ungesucht, nichts: n.nichts } as Record<string, number>;
  }, [leads, status, segment]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-foreground">Leads</h1>
          <p className="text-sm text-muted-foreground">
            {gefiltert.length} von {leads.length} Leads
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setNeueFirma(!neueFirma)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-secondary"
          >
            <Building2 className="h-4 w-4" /> Firma von Hand anlegen
          </button>
          <Link
            href="/admin/crm/import"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Importieren
          </Link>
        </div>
      </div>

      {neueFirma && (
        <FirmaFormular
          abbrechen={() => setNeueFirma(false)}
          angelegt={(id) => {
            // Filter leeren, damit die neue Firma sicher sichtbar ist, und
            // gleich aufklappen -- dort kommen die Mitarbeiter dazu.
            setNeueFirma(false);
            setStatus("");
            setSegment("");
            setEmailFilter("");
            setSuche("");
            setOffen(id);
          }}
        />
      )}

      <EmailsHolen leads={gefiltert} />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-border bg-card px-3 py-2 text-sm"
        >
          <option value="">Alle Status</option>
          {CRM_STATUS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={segment}
          onChange={(e) => setSegment(e.target.value)}
          className="rounded-xl border border-border bg-card px-3 py-2 text-sm"
        >
          <option value="">Alle Branchen</option>
          {CRM_SEGMENTE.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={emailFilter}
          onChange={(e) => setEmailFilter(e.target.value)}
          aria-label="E-Mail-Stand"
          className="rounded-xl border border-border bg-card px-3 py-2 text-sm"
        >
          {EMAIL_FILTER.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label} ({emailAnzahl[f.key] ?? 0})
            </option>
          ))}
        </select>
        <input
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="Firma, Person, Ort oder Kanton filtern…"
          className="flex-1 rounded-xl border border-border bg-card px-4 py-2 text-sm"
        />
      </div>

      {gefiltert.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          Keine Leads für diese Auswahl.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-border bg-secondary/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Ort</th>
                <th className="px-4 py-3 font-medium">Kategorie</th>
                <th className="px-4 py-3 font-medium">Bewertung</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Letzter Kontakt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {gefiltert.map((l) => (
                <LeadReihe key={l.id} lead={l} offen={offen === l.id} umschalten={() => setOffen(offen === l.id ? null : l.id)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function LeadReihe({ lead: l, offen, umschalten }: { lead: LeadZeile; offen: boolean; umschalten: () => void }) {
  const [laeuft, starte] = useTransition();
  const [notiz, setNotiz] = useState(l.notiz ?? "");
  const [gespeichert, setGespeichert] = useState(false);

  return (
    <>
      <tr id={`lead-${l.id}`} className={`align-top hover:bg-secondary/30 ${offen ? "bg-secondary/30" : ""}`}>
        <td className="px-4 py-3">
          <button type="button" onClick={umschalten} className="text-left font-medium text-foreground hover:text-accent">
            {l.name}
          </button>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {l.telefon && (
              <a href={`tel:${l.telefon.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 hover:text-accent">
                <Phone className="h-3 w-3" /> {l.telefon}
              </a>
            )}
            {l.website && (
              <a
                href={l.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-accent"
              >
                <Globe className="h-3 w-3" /> {websiteKurz(l.website)}
              </a>
            )}
          </div>
          {l.kontakte.length > 0 && (
            <button
              type="button"
              onClick={umschalten}
              className="mt-1 inline-flex items-center gap-1 text-left text-xs text-muted-foreground hover:text-accent"
            >
              <Users className="h-3 w-3 shrink-0" />
              {l.kontakte.map((k) => kontaktName(k)).join(", ")}
            </button>
          )}
        </td>
        <td className="px-4 py-3 text-muted-foreground">
          {l.ort ?? "—"}
          {l.kanton ? ` (${l.kanton})` : ""}
        </td>
        <td className="px-4 py-3 text-muted-foreground">
          {crmSegmentInfo(l.segment).label}
          {l.googleKategorie && <div className="text-xs">{l.googleKategorie}</div>}
        </td>
        <td className="px-4 py-3 text-muted-foreground">
          {l.googleBewertung != null ? (
            <span className="inline-flex items-center gap-1">
              <Star className="h-3 w-3 text-amber-500" /> {l.googleBewertung.toFixed(1)}
              <span className="text-xs">({l.googleBewertungen ?? 0})</span>
            </span>
          ) : (
            "—"
          )}
        </td>
        <td className="px-4 py-3">
          <select
            value={l.status}
            disabled={laeuft}
            onChange={(e) => starte(() => setzeLeadStatus(l.id, e.target.value))}
            className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium ${crmStatusInfo(l.status).farbe}`}
          >
            {CRM_STATUS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </td>
        <td className="px-4 py-3 text-xs text-muted-foreground">
          {datum(l.letzterKontaktAm)}
          <LetzteMail mails={l.mails} />
          <div>
            {QUELLE_LABEL[l.quelle] ?? l.quelle} {datum(l.importiertAm)}
            {l.herkunft && <div>über {l.herkunft}</div>}
          </div>
        </td>
      </tr>
      {offen && (
        <tr className="bg-secondary/30">
          <td colSpan={6} className="px-4 py-4">
            <p className="mb-3 text-xs text-muted-foreground">{l.adresse}</p>
            <AnfragenVerlauf anfragen={l.anfragen} />
            <MailVerlauf mails={l.mails} />
            {l.website && <EmailsHolenFirma lead={l} />}
            <Ansprechpersonen leadId={l.id} kontakte={l.kontakte} />
            <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Notiz zur Firma</h3>
            <textarea
              value={notiz}
              onChange={(e) => setNotiz(e.target.value)}
              placeholder="Notiz zum Gespräch, nächster Schritt …"
              rows={3}
              className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm"
            />
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                disabled={laeuft}
                onClick={() =>
                  starte(async () => {
                    await speichereLeadAngaben(l.id, { notiz });
                    setGespeichert(true);
                  })
                }
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                Notiz speichern
              </button>
              {gespeichert && <span className="text-xs text-emerald-700">Gespeichert</span>}
              <button
                type="button"
                disabled={laeuft}
                onClick={() => {
                  if (confirm(`${l.name} aus dem CRM löschen?`)) starte(() => loescheLead(l.id));
                }}
                className="ml-auto text-xs text-red-600 hover:underline"
              >
                Lead löschen
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function kontaktName(k: KontaktZeile): string {
  const name = [k.vorname, k.nachname].filter(Boolean).join(" ") || k.email || "—";
  return `${name} (${crmFunktionInfo(k.funktion).label})`;
}

const LEERER_KONTAKT: KontaktAngaben = {
  anrede: "",
  vorname: "",
  nachname: "",
  funktion: "inhaber",
  email: "",
  telefon: "",
  mobile: "",
  werbeEinwilligung: false,
  notiz: "",
};

function mailArt(m: MailZeile): string {
  return m.schritt === 1 ? "Erstmail" : "Erinnerung";
}

// In der Liste: die letzte Kampagnen-Mail, damit niemand doppelt anschreibt.
function LetzteMail({ mails }: { mails: MailZeile[] }) {
  const gesendet = mails.filter((m) => m.status === "gesendet");
  const letzte = gesendet[gesendet.length - 1];
  if (!letzte) return null;
  return (
    <div className="mt-1 inline-flex items-center gap-1 text-accent">
      <Mail className="h-3 w-3" /> {mailArt(letzte)} {datum(letzte.gesendetAm)}
    </div>
  );
}

function AnfragenVerlauf({ anfragen }: { anfragen: AnfrageZeile[] }) {
  if (anfragen.length === 0) return null;
  return (
    <div className="mb-4">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Anfragen über die Webseite</h3>
      <ul className="space-y-3">
        {anfragen.map((a, i) => (
          <li key={i} className="rounded-xl border border-border bg-card p-3 text-sm">
            <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{datum(a.datum)}</span>
              {a.branche && <span>{a.branche}</span>}
              {a.groesse && <span>{a.groesse}</span>}
              {a.zeitrahmen && <span>{a.zeitrahmen}</span>}
              {a.herkunft && <span>über {a.herkunft}</span>}
            </div>
            {a.loesungen.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {a.loesungen.map((s) => (
                  <span key={s} className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                    {LOESUNGEN.find((x) => x.slug === s)?.name ?? s}
                  </span>
                ))}
              </div>
            )}
            {a.beschreibung && <p className="mt-2 whitespace-pre-line text-foreground">{a.beschreibung}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MailVerlauf({ mails }: { mails: MailZeile[] }) {
  if (mails.length === 0) return null;
  return (
    <div className="mb-4">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mails aus Kampagnen</h3>
      <ul className="space-y-1 text-xs text-muted-foreground">
        {mails.map((m, i) => (
          <li key={i} className="flex flex-wrap gap-x-3">
            <span className="font-medium text-foreground">{datum(m.gesendetAm)}</span>
            <span>{mailArt(m)}</span>
            <span>„{m.kampagne}“</span>
            <span>an {m.email}</span>
            <span className={m.status === "fehler" ? "text-red-600" : ""}>
              {m.status === "gesendet" ? "gesendet" : m.status === "fehler" ? "Fehler, wird erneut versucht" : "wird gesendet"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Firmen mit Webseite, aber ohne erfasste E-Mail, die noch nie durchsucht
// wurden -- die holt der Sammelknopf in Runden zu 10.
function brauchtEmailSuche(l: LeadZeile): boolean {
  return !!l.website && !l.emailsGesuchtAm && !l.kontakte.some((k) => k.email);
}

function EmailsHolen({ leads }: { leads: LeadZeile[] }) {
  const router = useRouter();
  const offen = leads.filter(brauchtEmailSuche);
  const [lauf, setLauf] = useState<{ fertig: number; gesamt: number; neu: number } | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  if (offen.length === 0 && !lauf) return null;

  async function start() {
    setLaeuft(true);
    const ids = offen.map((l) => l.id);
    let fertig = 0;
    let neu = 0;
    setLauf({ fertig, gesamt: ids.length, neu });
    for (let i = 0; i < ids.length; i += 10) {
      try {
        const r = await holeEmails(ids.slice(i, i + 10));
        neu += r.reduce((s, x) => s + x.neu, 0);
      } catch (err) {
        console.error("E-Mails holen fehlgeschlagen", err);
      }
      fertig = Math.min(ids.length, i + 10);
      setLauf({ fertig, gesamt: ids.length, neu });
    }
    setLaeuft(false);
    router.refresh();
  }

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm">
      <Mail className="h-4 w-4 text-muted-foreground" />
      {lauf ? (
        <span>
          {laeuft ? "Webseiten werden gelesen…" : "Fertig."} {lauf.fertig} von {lauf.gesamt} Firmen, {lauf.neu} Adressen
          neu übernommen.
        </span>
      ) : (
        <span>{offen.length} Firmen in dieser Auswahl haben eine Webseite, aber noch keine E-Mail.</span>
      )}
      {!laeuft && offen.length > 0 && (
        <button
          type="button"
          onClick={start}
          className="ml-auto rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          E-Mails von den Webseiten holen
        </button>
      )}
    </div>
  );
}

function EmailsHolenFirma({ lead: l }: { lead: LeadZeile }) {
  const router = useRouter();
  const [laeuft, starte] = useTransition();
  const [text, setText] = useState<string | null>(null);
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
      <button
        type="button"
        disabled={laeuft}
        onClick={() =>
          starte(async () => {
            const [r] = await holeEmails([l.id]);
            setText(r?.text ?? "nicht gefunden");
            router.refresh();
          })
        }
        className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground hover:bg-secondary disabled:opacity-50"
      >
        <Mail className="h-3 w-3" /> {laeuft ? "Webseite wird gelesen…" : "E-Mails von der Webseite holen"}
      </button>
      <span>
        {text ?? (l.emailsGesuchtAm ? `Zuletzt am ${datum(l.emailsGesuchtAm)}: ${l.emailsSuche ?? ""}` : "Noch nicht gesucht.")}
      </span>
    </div>
  );
}

function alsAngaben(k: KontaktZeile): KontaktAngaben {
  return {
    anrede: k.anrede ?? "",
    vorname: k.vorname ?? "",
    nachname: k.nachname ?? "",
    funktion: k.funktion,
    email: k.email ?? "",
    telefon: k.telefon ?? "",
    mobile: k.mobile ?? "",
    werbeEinwilligung: k.werbeEinwilligung,
    notiz: k.notiz ?? "",
  };
}

// Beliebig viele Personen je Firma (Inhaber, IT, Projektleitung, ...), jede mit
// eigener E-Mail und Telefonnummer.
function Ansprechpersonen({ leadId, kontakte }: { leadId: string; kontakte: KontaktZeile[] }) {
  const [bearbeite, setBearbeite] = useState<string | null>(null);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Ansprechpersonen ({kontakte.length})
        </h3>
        {bearbeite !== "neu" && (
          <button
            type="button"
            onClick={() => setBearbeite("neu")}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium hover:bg-secondary"
          >
            <Plus className="h-3 w-3" /> Person hinzufügen
          </button>
        )}
      </div>
      <div className="space-y-2">
        {kontakte.map((k) =>
          bearbeite === k.id ? (
            <KontaktFormular key={k.id} leadId={leadId} id={k.id} start={alsAngaben(k)} fertig={() => setBearbeite(null)} />
          ) : (
            <KontaktKarte key={k.id} kontakt={k} bearbeiten={() => setBearbeite(k.id)} />
          )
        )}
        {bearbeite === "neu" && (
          <KontaktFormular leadId={leadId} id={null} start={LEERER_KONTAKT} fertig={() => setBearbeite(null)} />
        )}
        {kontakte.length === 0 && bearbeite !== "neu" && (
          <p className="text-xs text-muted-foreground">Noch keine Person erfasst.</p>
        )}
      </div>
    </div>
  );
}

function KontaktKarte({ kontakt: k, bearbeiten }: { kontakt: KontaktZeile; bearbeiten: () => void }) {
  const [laeuft, starte] = useTransition();
  const name = [k.anrede, k.vorname, k.nachname].filter(Boolean).join(" ") || "—";
  return (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-1 rounded-xl border border-border bg-card px-3 py-2 text-sm">
      <div className="min-w-[180px]">
        <div className="font-medium text-foreground">{name}</div>
        <div className="text-xs text-muted-foreground">
          {crmFunktionInfo(k.funktion).label}
          {k.quelle === "webseite" && <span className="ml-1 rounded bg-secondary px-1">von Webseite</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {k.email && (
          <a href={`mailto:${k.email}`} className="inline-flex items-center gap-1 hover:text-accent">
            <Mail className="h-3 w-3" /> {k.email}
            {!k.werbeEinwilligung && <span className="text-amber-700">(keine Werbe-Einwilligung)</span>}
          </a>
        )}
        {k.telefon && (
          <a href={`tel:${k.telefon.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 hover:text-accent">
            <Phone className="h-3 w-3" /> {k.telefon}
          </a>
        )}
        {k.mobile && (
          <a href={`tel:${k.mobile.replace(/\s/g, "")}`} className="inline-flex items-center gap-1 hover:text-accent">
            <Smartphone className="h-3 w-3" /> {k.mobile}
          </a>
        )}
        {k.notiz && <div className="basis-full">{k.notiz}</div>}
      </div>
      <div className="flex gap-3 text-xs">
        <button type="button" onClick={bearbeiten} className="text-accent hover:underline">
          Bearbeiten
        </button>
        <button
          type="button"
          disabled={laeuft}
          onClick={() => {
            if (confirm(`${name} löschen?`)) starte(() => loescheKontakt(k.id));
          }}
          className="text-red-600 hover:underline"
        >
          Löschen
        </button>
      </div>
    </div>
  );
}

function KontaktFormular({
  leadId,
  id,
  start,
  fertig,
}: {
  leadId: string;
  id: string | null;
  start: KontaktAngaben;
  fertig: () => void;
}) {
  const [laeuft, starte] = useTransition();
  const [k, setK] = useState<KontaktAngaben>(start);
  const [fehler, setFehler] = useState<string | null>(null);
  const feld = (name: Exclude<keyof KontaktAngaben, "werbeEinwilligung">) => ({
    value: k[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setK({ ...k, [name]: e.target.value }),
  });
  const css = "rounded-xl border border-border bg-card px-3 py-2 text-sm";

  return (
    <div className="rounded-xl border border-accent/40 bg-card p-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <select {...feld("anrede")} className={css}>
          <option value="">Anrede</option>
          {CRM_ANREDEN.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <input {...feld("vorname")} placeholder="Vorname" className={css} />
        <input {...feld("nachname")} placeholder="Nachname" className={css} />
        <select {...feld("funktion")} className={css}>
          {CRM_FUNKTIONEN.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label}
            </option>
          ))}
        </select>
        <input {...feld("email")} type="email" placeholder="E-Mail" className={`${css} sm:col-span-2`} />
        <input {...feld("telefon")} type="tel" placeholder="Telefon direkt" className={css} />
        <input {...feld("mobile")} type="tel" placeholder="Mobile" className={css} />
        <textarea {...feld("notiz")} placeholder="Notiz zur Person" rows={2} className={`${css} sm:col-span-4`} />
      </div>
      <label className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          checked={k.werbeEinwilligung}
          onChange={(e) => setK({ ...k, werbeEinwilligung: e.target.checked })}
        />
        Hat eingewilligt, Werbe-Mails zu erhalten (sonst nur persönlicher Kontakt)
      </label>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          disabled={laeuft}
          onClick={() =>
            starte(async () => {
              const ergebnis = await speichereKontakt(leadId, id, k);
              if (ergebnis.ok) fertig();
              else setFehler(ergebnis.fehler);
            })
          }
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {id ? "Person speichern" : "Person hinzufügen"}
        </button>
        <button type="button" onClick={fertig} className="text-xs text-muted-foreground hover:underline">
          Abbrechen
        </button>
        {fehler && <span className="text-xs text-red-600">{fehler}</span>}
      </div>
    </div>
  );
}

const LEERE_FIRMA: FirmaAngaben = {
  name: "",
  segment: "handwerk",
  adresse: "",
  plz: "",
  ort: "",
  kanton: "",
  telefon: "",
  website: "",
  notiz: "",
};

function FirmaFormular({ abbrechen, angelegt }: { abbrechen: () => void; angelegt: (id: string) => void }) {
  const [laeuft, starte] = useTransition();
  const [f, setF] = useState<FirmaAngaben>(LEERE_FIRMA);
  const [fehler, setFehler] = useState<string | null>(null);
  const feld = (name: keyof FirmaAngaben) => ({
    value: f[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF({ ...f, [name]: e.target.value }),
  });
  const css = "rounded-xl border border-border bg-card px-3 py-2 text-sm";

  return (
    <div className="mb-6 rounded-2xl border border-accent/40 bg-card p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-foreground">Neue Firma</h2>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input {...feld("name")} placeholder="Firmenname *" className={`${css} sm:col-span-3`} />
        <select {...feld("segment")} className={css}>
          {CRM_SEGMENTE.map((s) => (
            <option key={s.key} value={s.key}>
              {s.key === "sonstiges" ? "Sonstige" : s.label}
            </option>
          ))}
        </select>
        <input {...feld("adresse")} placeholder="Strasse, Nr." className={`${css} sm:col-span-2`} />
        <input {...feld("plz")} placeholder="PLZ" className={css} />
        <input {...feld("ort")} placeholder="Ort" className={css} />
        <select {...feld("kanton")} className={css}>
          <option value="">Kanton</option>
          {CH_KANTONE.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <input {...feld("telefon")} type="tel" placeholder="Telefon (Zentrale)" className={css} />
        <input {...feld("website")} placeholder="Website" className={`${css} sm:col-span-2`} />
        <textarea {...feld("notiz")} placeholder="Notiz zur Firma" rows={2} className={`${css} sm:col-span-4`} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          disabled={laeuft}
          onClick={() =>
            starte(async () => {
              const ergebnis = await legeFirmaAn(f);
              if (ergebnis.ok) angelegt(ergebnis.id);
              else setFehler(ergebnis.fehler);
            })
          }
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Firma anlegen
        </button>
        <button type="button" onClick={abbrechen} className="text-xs text-muted-foreground hover:underline">
          Abbrechen
        </button>
        {fehler && <span className="text-xs text-red-600">{fehler}</span>}
        <span className="ml-auto text-xs text-muted-foreground">Mitarbeiter fügst du danach in der aufgeklappten Firma hinzu.</span>
      </div>
    </div>
  );
}

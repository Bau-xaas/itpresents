"use client";

import { useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ImageIcon, Link2, Mail, Monitor, Pause, Play, Send, Smartphone, Square, SquareStack } from "lucide-react";
import { CH_KANTONE, CRM_SEGMENTE } from "@/lib/crm";
import { SITE } from "@/lib/site";
import {
  baueKampagnenMail,
  kampagnenLink,
  kampagnenStatusInfo,
  MAIL_BANNER,
  PLATZHALTER,
  setzePlatzhalter,
  TEXT_FORMATE,
  KASTEN_ZIELE,
  type MailArtikel,
} from "@/lib/kampagnen";
import {
  loescheNeuigkeit,
  speichereNeuigkeit,
  loescheKampagne,
  sendeRundeJetzt,
  sendeTestmail,
  setzeKampagnenStatus,
  speichereKampagne,
  sperreAdresse,
  type KampagnenAngaben,
} from "./actions";

type KampagneZeile = KampagnenAngaben & {
  id: string;
  status: string;
  offen: number;
  // Issue #67: wann die Adressen auslaufen
  auslauf: { text: string; zustand: "laeuft" | "bald" | "leer" };
  erst: number;
  erinnerung: number;
  fehler: number;
  reagiert: number;
  empfaenger: { leadId: string; firma: string; ort: string | null; email: string; person: string }[];
};

type ProtokollZeile = {
  id: string;
  leadId: string;
  kampagne: string;
  firma: string;
  email: string;
  schritt: number;
  status: string;
  fehler: string | null;
  gesendetAm: string;
};

// Vorschlag fuer eine neue Kampagne (Text des Nutzers, 2026-11-11). Ersatz
// mit {{firma|…}}, damit es auch ohne Firmennamen sauber liest.
const VORLAGE: KampagnenAngaben = {
  name: "",
  segment: "",
  kanton: "",
  auchOhneEinwilligung: false,
  betreff: "Individuelle Software für {{firma|Ihr Unternehmen}} – zuerst als Mockup",
  text: `{{anrede}}

viele KMU arbeiten mit Excel-Listen, Papier und Programmen, die nur halb zum eigenen Ablauf passen. Genau dort setze ich an: Ich entwickle für {{firma|Ihnen}} eine Lösung, die zu Ihrem Betrieb passt – vom Kundenportal über Offerten und Einsatzplanung bis zur eigenen App.

[kasten]

Was Sie davon haben:
• Ein Ansprechpartner in der Schweiz – von der Analyse bis zum Betrieb
• Zuerst ein klickbares Mockup zum Fixpreis, erst danach entscheiden Sie
• Messbare Verbesserung statt Software um der Software willen

Beschreiben Sie in drei Minuten, was Sie brauchen:
{{link}}

Oder antworten Sie einfach auf diese Mail – ich melde mich persönlich.

Freundliche Grüsse
Dario Cataldo
${SITE.name}`,
  erinnerungBetreff: `Kurz nachgefragt: Ihr Mockup bei ${SITE.name}`,
  erinnerungText: `{{anrede}}

vor einer Woche habe ich Ihnen angeboten, eine Lösung für {{firma|Ihr Unternehmen}} zuerst als Mockup zu zeigen. Gibt es einen Ablauf, der Ihnen heute besonders viel Zeit kostet?

In drei Minuten zur Anfrage:
{{link}}

Bei Fragen antworten Sie einfach auf diese Mail.

Freundliche Grüsse
Dario Cataldo`,
  erinnerungNachTagen: 7,
  tageslimit: 20,
  banner: "",
  erinnerungBanner: "",
  neuigkeitenInErstmail: false,
};

function datum(iso: string) {
  return new Date(iso).toLocaleString("de-CH", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Zurich" });
}

export function KampagnenVerwaltung(p: {
  kampagnen: KampagneZeile[];
  antwortAn: string;
  testAdressen: string[];
  protokoll: ProtokollZeile[];
  absender: string;
  abmeldenMoeglich: boolean;
  cronEingerichtet: boolean;
  gesperrt: number;
  neuigkeiten: NeuigkeitZeile[];
  artikel: MailArtikel[];
}) {
  const [bearbeite, setBearbeite] = useState<string | null>(null);
  const zusatz = { neuigkeiten: p.neuigkeiten.filter((n) => n.imBanner), artikel: p.artikel };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-light text-foreground">Kampagnen</h1>
          <p className="text-sm text-muted-foreground">
            Automatische Mails an die Firmen im CRM: Erstmail, eine Erinnerung, dann Schluss. Absender {p.absender},
            Antworten an {p.antwortAn}.
          </p>
        </div>
        {bearbeite !== "neu" && (
          <button
            type="button"
            onClick={() => setBearbeite("neu")}
            className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Neue Kampagne
          </button>
        )}
      </div>

      {(!p.cronEingerichtet || !p.abmeldenMoeglich) && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {!p.cronEingerichtet && (
            <p>
              <strong>CRON_SECRET fehlt in Vercel:</strong> Der tägliche automatische Versand ist gesperrt. „Jetzt
              senden“ funktioniert trotzdem.
            </p>
          )}
          {!p.abmeldenMoeglich && (
            <p>
              <strong>Abmeldelink nicht möglich:</strong> ABMELDE_SECRET (mind. 32 Zeichen) fehlt in Vercel – ohne
              Abmeldelink wird nichts versendet.
            </p>
          )}
        </div>
      )}

      {bearbeite === "neu" && <KampagnenFormular id={null} start={VORLAGE} fertig={() => setBearbeite(null)} zusatz={zusatz} />}

      {p.kampagnen.length === 0 && bearbeite !== "neu" && (
        <p className="rounded-2xl border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          Noch keine Kampagne. Zuerst Leads importieren und unter Leads die E-Mails von den Webseiten holen, dann hier eine Kampagne anlegen.
        </p>
      )}

      {p.kampagnen.map((k) =>
        bearbeite === k.id ? (
          <KampagnenFormular key={k.id} id={k.id} start={k} fertig={() => setBearbeite(null)} zusatz={zusatz} />
        ) : (
          <KampagnenKarte key={k.id} k={k} testAdressen={p.testAdressen} bearbeiten={() => setBearbeite(k.id)} />
        ),
      )}

      <Neuigkeiten zeilen={p.neuigkeiten} />

      <Protokoll zeilen={p.protokoll} gesperrt={p.gesperrt} />
    </div>
  );
}

function KampagnenKarte({ k, bearbeiten, testAdressen }: { k: KampagneZeile; bearbeiten: () => void; testAdressen: string[] }) {
  const testText = testAdressen.length
    ? `Testmails gesendet an ${testAdressen[0]} (mit Beispiel-Firma)${testAdressen.length > 1 ? ` und ${testAdressen.slice(1).join(", ")} (ohne Name/Firma)` : ""}.`
    : "Keine Testadresse gesetzt.";
  const [laeuft, starte] = useTransition();
  const [meldung, setMeldung] = useState<string | null>(null);
  const status = kampagnenStatusInfo(k.status);
  const zielgruppe = [CRM_SEGMENTE.find((s) => s.key === k.segment)?.label ?? "Alle Branchen", k.kanton || "alle Kantone"].join(", ");
  const tu = (f: () => Promise<{ ok: boolean; fehler?: string } | { ok: true }>, gut: string) =>
    starte(async () => {
      const r = await f();
      setMeldung(r.ok ? gut : ((r as { fehler?: string }).fehler ?? "Fehler"));
    });
  const knopf = "inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary disabled:opacity-50";

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">{k.name}</h2>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.farbe}`}>{status.label}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {zielgruppe} · {k.auchOhneEinwilligung ? "auch ohne Werbe-Einwilligung" : "nur mit Werbe-Einwilligung"} · max.{" "}
            {k.tageslimit} pro Tag · Erinnerung {k.erinnerungText ? `nach ${k.erinnerungNachTagen} Tagen` : "keine"}
          </p>
        </div>
        <button type="button" onClick={bearbeiten} className="text-xs text-accent hover:underline">
          Bearbeiten
        </button>
      </div>

      {/* Issue #67: bis wann die Adressen reichen. Nur bei laufender
          Kampagne hervorgehoben; sonst als Hinweis, wie weit sie reichen. */}
      <p
        className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
          k.status !== "aktiv"
            ? "bg-secondary text-muted-foreground"
            : k.auslauf.zustand === "leer"
              ? "bg-red-50 text-red-700"
              : k.auslauf.zustand === "bald"
                ? "bg-amber-50 text-amber-800"
                : "bg-emerald-50 text-emerald-800"
        }`}
      >
        {k.auslauf.text}
        {k.status === "aktiv" && k.auslauf.zustand !== "laeuft" && (
          <Link href="/admin/crm/import" className="ml-1 underline">
            → Leads nachladen
          </Link>
        )}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          ["Noch offen", k.offen],
          ["Erstmails", k.erst],
          ["Erinnerungen", k.erinnerung],
          ["Reagiert", k.reagiert],
          ["Fehler", k.fehler],
        ].map(([l, w]) => (
          <div key={l as string} className="rounded-xl bg-secondary/50 px-3 py-2">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="text-lg font-semibold tabular-nums text-foreground">{w}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {k.status !== "aktiv" && k.status !== "beendet" && (
          <button type="button" disabled={laeuft} className={knopf} onClick={() => tu(() => setzeKampagnenStatus(k.id, "aktiv"), "Kampagne läuft. Der tägliche Versand übernimmt.")}>
            <Play className="h-3 w-3" /> Starten
          </button>
        )}
        {/* Beendet ist nicht endgueltig (Nutzer 2026-11-18: "kann ich sie wieder
            aktivieren?"): wieder aufnehmen verschickt offene Erinnerungen und
            Erstmails an neue Empfaenger, je im Tageslimit. */}
        {k.status === "beendet" && (
          <button
            type="button"
            disabled={laeuft}
            className={knopf}
            onClick={() =>
              confirm(`Kampagne wieder aufnehmen? Ab dem nächsten Versandtag gehen fällige Erinnerungen und Erstmails an neue Empfänger raus, höchstens ${k.tageslimit} pro Tag.`) &&
              tu(() => setzeKampagnenStatus(k.id, "aktiv"), "Kampagne läuft wieder. Der tägliche Versand übernimmt.")
            }
          >
            <Play className="h-3 w-3" /> Wieder aufnehmen
          </button>
        )}
        {k.status === "aktiv" && (
          <>
            <button type="button" disabled={laeuft} className={knopf} onClick={() => tu(() => setzeKampagnenStatus(k.id, "pausiert"), "Pausiert.")}>
              <Pause className="h-3 w-3" /> Pausieren
            </button>
            <button
              type="button"
              disabled={laeuft}
              className={knopf}
              onClick={() =>
                confirm(`Jetzt bis zu ${k.tageslimit} Mails an echte Firmen senden?`) &&
                starte(async () => {
                  const r = await sendeRundeJetzt(k.id);
                  setMeldung(r.ok ? `Gesendet: ${r.ergebnis[0].gesendet}, Fehler: ${r.ergebnis[0].fehler}.` : r.fehler);
                })
              }
            >
              <Send className="h-3 w-3" /> Heutige Runde jetzt senden
            </button>
          </>
        )}
        {k.status !== "beendet" && k.status !== "entwurf" && (
          <button type="button" disabled={laeuft} className={knopf} onClick={() => tu(() => setzeKampagnenStatus(k.id, "beendet"), "Beendet.")}>
            <Square className="h-3 w-3" /> Beenden
          </button>
        )}
        <button type="button" disabled={laeuft} className={knopf} onClick={() => tu(() => sendeTestmail(k.id, 1), testText)}>
          <Mail className="h-3 w-3" /> Testmail
        </button>
        {k.erinnerungText && (
          <button type="button" disabled={laeuft} className={knopf} onClick={() => tu(() => sendeTestmail(k.id, 2), testText.replace("Testmails", "Test-Erinnerungen"))}>
            <Mail className="h-3 w-3" /> Test-Erinnerung
          </button>
        )}
        {k.status === "entwurf" && (
          <button
            type="button"
            disabled={laeuft}
            className="ml-auto text-xs text-red-600 hover:underline"
            onClick={() => {
              if (confirm(`Kampagne „${k.name}“ löschen?`)) tu(() => loescheKampagne(k.id), "Gelöscht.");
            }}
          >
            Löschen
          </button>
        )}
      </div>
      {meldung && <p className="mt-3 text-xs text-muted-foreground">{meldung}</p>}
      <Empfaenger k={k} />
    </div>
  );
}

// Wer als Naechstes eine Erstmail bekommt, in Versand-Reihenfolge. Passt eine
// Firma nicht: im CRM den Status von „Neu“ wegstellen, dann faellt sie raus.
function Empfaenger({ k }: { k: KampagneZeile }) {
  const [offen, setOffen] = useState(false);
  if (k.offen === 0) return null;
  return (
    <div className="mt-4">
      <button type="button" onClick={() => setOffen(!offen)} className="text-xs font-medium text-accent hover:underline">
        {offen ? "Empfänger ausblenden" : `Empfänger anzeigen (${k.offen})`}
      </button>
      {offen && (
        <div className="mt-2 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] text-xs">
            <caption className="sr-only">Firmen, die als Nächstes eine Erstmail bekommen</caption>
            <thead className="bg-secondary/50 text-left text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Firma</th>
                <th className="px-3 py-2 font-medium">Ort</th>
                <th className="px-3 py-2 font-medium">An</th>
                <th className="px-3 py-2 font-medium">Person</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {k.empfaenger.map((e, i) => (
                <tr key={e.leadId} className={i < k.tageslimit ? "bg-emerald-50/50" : ""}>
                  <td className="px-3 py-1.5 text-muted-foreground">{i + 1}</td>
                  <td className="px-3 py-1.5">
                    <FirmaLink leadId={e.leadId} name={e.firma} />
                  </td>
                  <td className="px-3 py-1.5">{e.ort ?? "—"}</td>
                  <td className="px-3 py-1.5">{e.email}</td>
                  <td className="px-3 py-1.5">{e.person}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-3 py-2 text-xs text-muted-foreground">
            Grün = geht voraussichtlich in der nächsten Runde raus (Tageslimit {k.tageslimit}, fällige Erinnerungen gehen vor). Firma ausschliessen: unter Leads den
            Status von „Neu“ auf etwas anderes stellen.
            {k.offen > k.empfaenger.length ? ` Angezeigt die ersten ${k.empfaenger.length}.` : ""}
          </p>
        </div>
      )}
    </div>
  );
}

// Zur Firma im CRM, dort aufgeklappt (Nutzer 2026-11-12: „dann habe ich eine
// Gesamtübersicht“).
function FirmaLink({ leadId, name }: { leadId: string; name: string }) {
  return (
    <Link href={`/admin/crm/leads?lead=${leadId}`} className="font-medium text-foreground hover:text-accent hover:underline">
      {name}
    </Link>
  );
}

type VorschauZusatz = { neuigkeiten: NeuigkeitZeile[]; artikel: MailArtikel[] };

function KampagnenFormular({
  id,
  start,
  fertig,
  zusatz,
}: {
  id: string | null;
  start: KampagnenAngaben;
  fertig: () => void;
  zusatz: VorschauZusatz;
}) {
  const [a, setA] = useState<KampagnenAngaben>({
    name: start.name,
    segment: start.segment,
    kanton: start.kanton,
    auchOhneEinwilligung: start.auchOhneEinwilligung,
    betreff: start.betreff,
    text: start.text,
    erinnerungBetreff: start.erinnerungBetreff,
    erinnerungText: start.erinnerungText,
    erinnerungNachTagen: start.erinnerungNachTagen,
    tageslimit: start.tageslimit,
    banner: start.banner,
    erinnerungBanner: start.erinnerungBanner,
    neuigkeitenInErstmail: start.neuigkeitenInErstmail,
  });
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, starte] = useTransition();
  const feld = "w-full rounded-xl border border-border bg-card px-3 py-2 text-sm";
  const label = "mb-1 block text-xs font-medium text-muted-foreground";
  const set = <K extends keyof KampagnenAngaben>(key: K, wert: KampagnenAngaben[K]) => setA((x) => ({ ...x, [key]: wert }));

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-foreground">{id ? "Kampagne bearbeiten" : "Neue Kampagne"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={label}>Name (intern, erscheint auch im Trichter unter Vertrieb)</label>
          <input className={feld} value={a.name} onChange={(e) => set("name", e.target.value)} placeholder="z.B. Handwerk Solothurn Winter" />
        </div>
        <div>
          <label className={label}>Branche</label>
          <select className={feld} value={a.segment} onChange={(e) => set("segment", e.target.value)}>
            <option value="">Alle Branchen</option>
            {CRM_SEGMENTE.filter((s) => s.key !== "sonstiges").map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Kanton</label>
          <select className={feld} value={a.kanton} onChange={(e) => set("kanton", e.target.value)}>
            <option value="">Alle Kantone</option>
            {CH_KANTONE.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>Höchstens Mails pro Tag</label>
          <input type="number" min={1} max={100} className={feld} value={a.tageslimit} onChange={(e) => set("tageslimit", Number(e.target.value))} />
        </div>
        <div>
          <label className={label}>Erinnerung nach Tagen</label>
          <input type="number" min={2} max={60} className={feld} value={a.erinnerungNachTagen} onChange={(e) => set("erinnerungNachTagen", Number(e.target.value))} />
        </div>
        <label className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:col-span-2">
          <input type="checkbox" className="mt-0.5" checked={a.auchOhneEinwilligung} onChange={(e) => set("auchOhneEinwilligung", e.target.checked)} />
          <span>
            Auch an Kontakte <strong>ohne Werbe-Einwilligung</strong> senden (z.B. Adressen von Webseiten). Massenwerbung
            per Mail ohne Einwilligung ist nach UWG Art. 3 Abs. 1 lit. o auch an Firmen heikel – vorher rechtlich prüfen.
          </span>
        </label>

        <div className="sm:col-span-2">
          <MailFeld
            titel="Erstmail"
            betreffLabel="Betreff"
            betreff={a.betreff}
            setBetreff={(v) => set("betreff", v)}
            text={a.text}
            setText={(v) => set("text", v)}
            banner={a.banner}
            setBanner={(v) => set("banner", v)}
            angaben={a}
            zusatz={a.neuigkeitenInErstmail ? zusatz : null}
          />
          <label className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={a.neuigkeitenInErstmail}
              onChange={(e) => set("neuigkeitenInErstmail", e.target.checked)}
            />
            „Neu bei {SITE.name}“ auch unter der Erstmail (in der Erinnerung immer)
          </label>
        </div>
        <div className="sm:col-span-2">
          <MailFeld
            titel="Erinnerung"
            betreffLabel="Betreff (leer = keine Erinnerung)"
            betreff={a.erinnerungBetreff}
            setBetreff={(v) => set("erinnerungBetreff", v)}
            text={a.erinnerungText}
            setText={(v) => set("erinnerungText", v)}
            banner={a.erinnerungBanner}
            setBanner={(v) => set("erinnerungBanner", v)}
            angaben={a}
            zusatz={zusatz}
          />
        </div>
        <div className="text-xs text-muted-foreground sm:col-span-2">
          Platzhalter:{" "}
          {PLATZHALTER.map((x) => (
            <span key={x.key} className="mr-3">
              <code className="rounded bg-secondary px-1">{x.key}</code> {x.text}
            </span>
          ))}
          <br />
          Schreibweisen:{" "}
          {TEXT_FORMATE.map((x) => (
            <span key={x.beispiel} className="mr-3">
              <code className="rounded bg-secondary px-1">{x.beispiel}</code> {x.text}
            </span>
          ))}
          <br />
          Absenderzeile und Abmeldelink werden automatisch unten angefügt. Links auf die eigene Webseite bekommen automatisch die
          Kampagnen-Kennung (utm_campaign) – Anfragen daraus zeigen im CRM die Herkunft.
        </div>
      </div>
      {fehler && <p className="mt-3 text-sm text-red-600">{fehler}</p>}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          disabled={laeuft}
          onClick={() =>
            starte(async () => {
              const r = await speichereKampagne(id, a);
              if (r.ok) fertig();
              else setFehler(r.fehler);
            })
          }
          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Speichern
        </button>
        <button type="button" onClick={fertig} className="rounded-full border border-border px-4 py-2 text-sm">
          Abbrechen
        </button>
      </div>
    </div>
  );
}

// Ein Mailtext mit Werkzeugen (Link, Bild, Banner) und Vorschau daneben
// (Nutzer 2026-11-17: „sauber schön formatierte Mails, Links und Bilder als
// Banner zum Thema“). Die Vorschau rechnet mit derselben Funktion wie der
// Versand, mit Beispiel-Firma und Beispiel-Person.
function MailFeld(p: {
  titel: string;
  betreffLabel: string;
  betreff: string;
  setBetreff: (v: string) => void;
  text: string;
  setText: (v: string) => void;
  banner: string;
  setBanner: (v: string) => void;
  angaben: KampagnenAngaben;
  zusatz: VorschauZusatz | null;
}) {
  const feldRef = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  const [werkzeug, setWerkzeug] = useState<"link" | "bild" | "kasten" | null>(null);
  const [linkText, setLinkText] = useState("");
  const [linkUrl, setLinkUrl] = useState(`${SITE.url}/`);
  const [alsKnopf, setAlsKnopf] = useState(false);
  const [handy, setHandy] = useState(false);
  const feld = "w-full rounded-xl border border-border bg-card px-3 py-2 text-sm";
  const label = "mb-1 block text-xs font-medium text-muted-foreground";
  const werkzeugKnopf = (aktiv: boolean) =>
    `inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${aktiv ? "border-accent bg-accent/5 text-accent" : "border-border bg-card hover:bg-secondary"}`;

  // Fuegt an der Schreibmarke ein; eigene Zeile = mit Leerzeilen davor/danach.
  function einfuegen(stueck: string, eigeneZeile: boolean) {
    const el = feldRef.current;
    const von = el?.selectionStart ?? p.text.length;
    const bis = el?.selectionEnd ?? p.text.length;
    const vor = p.text.slice(0, von);
    const nach = p.text.slice(bis);
    const neu = eigeneZeile
      ? `${vor.replace(/\s*$/, "")}${vor.trim() ? "\n\n" : ""}${stueck}\n\n${nach.replace(/^\s*/, "")}`
      : `${vor}${stueck}${nach}`;
    p.setText(neu);
    setWerkzeug(null);
    const pos = neu.indexOf(stueck, Math.max(0, von - 2)) + stueck.length;
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  }

  // Eckige Klammern beendeten [Text](url) zu frueh -- sie fallen weg, und
  // ohne uebrigen Text gibt es keinen Link.
  const linkTextSauber = linkText.trim().replace(/[[\]]/g, "").trim();
  const linkFertig = linkTextSauber !== "" && /^https?:\/\/\S+$/.test(linkUrl.trim());
  const name = p.angaben.name.trim() || "vorschau";
  const link = kampagnenLink(name);
  const w = {
    lead: { name: "Muster Handwerk AG", ort: "Olten", segment: p.angaben.segment || "handwerk" },
    kontakt: { anrede: "Frau", nachname: "Muster" },
    link,
  };
  const mail = p.text.trim()
    ? baueKampagnenMail({
        betreff: setzePlatzhalter(p.betreff, w),
        text: setzePlatzhalter(p.text, w),
        abmeldeUrl: `${SITE.url}/abmelden`,
        banner: p.banner || null,
        bannerLink: link,
        kampagne: name,
        segment: w.lead.segment,
        neuigkeiten: p.zusatz?.neuigkeiten ?? [],
        artikel: p.zusatz?.artikel ?? [],
      })
    : null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/30 p-4">
      <h3 className="text-sm font-semibold text-foreground">{p.titel}</h3>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div>
          <label htmlFor={`${id}-betreff`} className={label}>
            {p.betreffLabel}
          </label>
          <input id={`${id}-betreff`} className={feld} value={p.betreff} onChange={(e) => p.setBetreff(e.target.value)} />
        </div>
        {MAIL_BANNER.length > 0 && <div>
          <label htmlFor={`${id}-banner`} className={label}>
            Banner oben
          </label>
          <select id={`${id}-banner`} className={feld} value={p.banner} onChange={(e) => p.setBanner(e.target.value)}>
            <option value="">Ohne Banner</option>
            {MAIL_BANNER.map((b) => (
              <option key={b.key} value={b.key}>
                {b.label}
              </option>
            ))}
          </select>
        </div>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={werkzeugKnopf(werkzeug === "link")} onClick={() => setWerkzeug(werkzeug === "link" ? null : "link")}>
              <Link2 className="h-3 w-3" /> Link einfügen
            </button>
            {MAIL_BANNER.length > 0 && (
              <button type="button" className={werkzeugKnopf(werkzeug === "bild")} onClick={() => setWerkzeug(werkzeug === "bild" ? null : "bild")}>
                <ImageIcon className="h-3 w-3" /> Bild einfügen
              </button>
            )}
            <button type="button" className={werkzeugKnopf(werkzeug === "kasten")} onClick={() => setWerkzeug(werkzeug === "kasten" ? null : "kasten")}>
              <SquareStack className="h-3 w-3" /> Kasten einfügen
            </button>
          </div>
          {werkzeug === "kasten" && (
            <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
              <p className="text-xs text-muted-foreground">
                Kasten „So arbeiten wir“ (Mockup → Analyse → Umsetzung) an der Cursor-Stelle. Der Knopf im Kasten führt auf:
              </p>
              <div className="flex flex-wrap gap-2">
                {KASTEN_ZIELE.map((z) => (
                  <button
                    key={z.marke}
                    type="button"
                    onClick={() => einfuegen(z.marke, true)}
                    className="rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:border-accent"
                  >
                    {z.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {werkzeug === "link" && (
            <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
              <input className={feld} value={linkText} onChange={(e) => setLinkText(e.target.value)} placeholder="Text, z.B. So arbeiten wir" />
              <input className={feld} value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://…" />
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={alsKnopf} onChange={(e) => setAlsKnopf(e.target.checked)} />
                Als Knopf (eigene Zeile)
              </label>
              <button
                type="button"
                disabled={!linkFertig}
                onClick={() => einfuegen(`[${linkTextSauber}](${linkUrl.trim().replace(/\(/g, "%28").replace(/\)/g, "%29")})`, alsKnopf)}
                className="self-start rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-40"
              >
                Einfügen
              </button>
            </div>
          )}
          {werkzeug === "bild" && (
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-card p-3">
              {MAIL_BANNER.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => einfuegen(`[bild: ${b.key}]`, true)}
                  className="flex flex-col gap-1 rounded-lg border border-border p-1.5 text-left text-xs hover:border-accent"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- dieselben Bilder wie in der Mail */}
                  <img src={`/mail/banner-${b.key}.png`} alt="" className="w-full rounded" />
                  {b.label}
                </button>
              ))}
            </div>
          )}
          <textarea ref={feldRef} aria-label={`Text ${p.titel}`} className={`${feld} min-h-72 flex-1 font-mono text-xs leading-relaxed`} value={p.text} onChange={(e) => p.setText(e.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">Vorschau (Beispiel: Frau Muster, Muster Handwerk AG)</span>
            <div className="flex gap-1">
              <button type="button" className={werkzeugKnopf(!handy)} onClick={() => setHandy(false)} aria-label="Computer">
                <Monitor className="h-3 w-3" />
              </button>
              <button type="button" className={werkzeugKnopf(handy)} onClick={() => setHandy(true)} aria-label="Handy">
                <Smartphone className="h-3 w-3" />
              </button>
            </div>
          </div>
          {mail ? (
            <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-[#f4f6fa]">
              <p className="truncate border-b border-border bg-card px-3 py-2 text-xs">
                <span className="text-muted-foreground">Betreff: </span>
                <strong>{mail.betreff || "—"}</strong>
              </p>
              <iframe
                title={`Vorschau ${p.titel}`}
                // Bilder vom eigenen Server, damit die Vorschau auch vor dem Deploy und im Preview stimmt
                srcDoc={mail.html.replaceAll(`${SITE.url}/mail/`, "/mail/")}
                sandbox=""
                className="mx-auto h-[36rem] border-0 bg-[#f4f6fa]"
                style={{ width: "100%", maxWidth: handy ? 375 : undefined }}
              />
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-border px-3 py-12 text-center text-xs text-muted-foreground">Noch kein Text.</p>
          )}
        </div>
      </div>
    </div>
  );
}

type NeuigkeitZeile = { id: string; titel: string; text: string; link: string | null; createdAt: string; imBanner: boolean };

// Banner „Neu bei IT-PRESENTS“ in jeder Erinnerung: die letzten drei
// Einträge der vergangenen 30 Tage.
function Neuigkeiten({ zeilen }: { zeilen: NeuigkeitZeile[] }) {
  const [titel, setTitel] = useState("");
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [meldung, setMeldung] = useState<string | null>(null);
  const [laeuft, starte] = useTransition();
  const feld = "w-full rounded-xl border border-border bg-card px-3 py-2 text-sm";
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Neu bei {SITE.name} (Banner in Erinnerungen)</h2>
        <p className="text-xs text-muted-foreground">
          Was diese Woche neu ist. Die letzten drei Einträge der vergangenen 30 Tage erscheinen in jeder Erinnerung
          (in der Erstmail nur, wenn bei der Kampagne angehakt). Z.B. neue Referenz, neue Branche, neues Angebot.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <input className={feld} value={titel} onChange={(e) => setTitel(e.target.value)} placeholder="Titel, z.B. Neu: Apps für iOS und Android" maxLength={120} />
        <input className={feld} value={link} onChange={(e) => setLink(e.target.value)} placeholder={`Link (optional), z.B. ${SITE.url}/apps`} />
        <textarea className={`${feld} sm:col-span-2`} rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ein bis zwei Sätze, was der Kunde davon hat" maxLength={400} />
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={laeuft}
          onClick={() =>
            starte(async () => {
              const r = await speichereNeuigkeit({ titel, text, link });
              setMeldung(r.ok ? "Gespeichert." : r.fehler);
              if (r.ok) {
                setTitel("");
                setText("");
                setLink("");
              }
            })
          }
          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Neuigkeit hinzufügen
        </button>
        {meldung && <span className="text-xs text-muted-foreground">{meldung}</span>}
      </div>
      {zeilen.length > 0 && (
        <ul className="divide-y divide-border text-sm">
          {zeilen.map((z) => (
            <li key={z.id} className="flex flex-wrap items-start gap-x-3 gap-y-1 py-2">
              <span className={`rounded-full px-2 py-0.5 text-xs ${z.imBanner ? "bg-emerald-50 text-emerald-700" : "bg-secondary text-muted-foreground"}`}>
                {z.imBanner ? "im Banner" : "nicht mehr"}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-foreground">{z.titel}</div>
                <div className="text-xs text-muted-foreground">
                  {z.text}
                  {z.link && <> · {z.link}</>} · {datum(z.createdAt)}
                </div>
              </div>
              <button
                type="button"
                disabled={laeuft}
                onClick={() => {
                  if (confirm(`„${z.titel}“ löschen?`)) starte(async () => void (await loescheNeuigkeit(z.id)));
                }}
                className="text-xs text-red-600 hover:underline"
              >
                Löschen
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Protokoll({ zeilen, gesperrt }: { zeilen: ProtokollZeile[]; gesperrt: number }) {
  const [email, setEmail] = useState("");
  const [meldung, setMeldung] = useState<string | null>(null);
  const [laeuft, starte] = useTransition();
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-foreground">Versandprotokoll</h2>
      {zeilen.length === 0 ? (
        <p className="text-sm text-muted-foreground">Noch nichts versendet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <caption className="sr-only">Zuletzt versendete Kampagnen-Mails</caption>
            <thead className="border-b border-border bg-secondary/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Wann</th>
                <th className="px-3 py-2 font-medium">Firma</th>
                <th className="px-3 py-2 font-medium">An</th>
                <th className="px-3 py-2 font-medium">Kampagne</th>
                <th className="px-3 py-2 font-medium">Mail</th>
                <th className="px-3 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {zeilen.map((z) => (
                <tr key={z.id}>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{datum(z.gesendetAm)}</td>
                  <td className="px-3 py-2">
                    <FirmaLink leadId={z.leadId} name={z.firma} />
                  </td>
                  <td className="px-3 py-2 text-xs">{z.email}</td>
                  <td className="px-3 py-2 text-xs">{z.kampagne}</td>
                  <td className="px-3 py-2 text-xs">{z.schritt === 1 ? "Erstmail" : "Erinnerung"}</td>
                  <td className={`px-3 py-2 text-xs ${z.status === "fehler" ? "text-red-600" : "text-muted-foreground"}`}>
                    {z.status === "fehler" ? `Fehler (${z.fehler ?? "?"})` : z.status === "laeuft" ? "wird gesendet" : "gesendet"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">{gesperrt} Adressen gesperrt (abgemeldet oder von Hand).</span>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Adresse sperren…"
          className="rounded-xl border border-border bg-card px-3 py-1.5 text-sm"
        />
        <button
          type="button"
          disabled={laeuft}
          onClick={() =>
            starte(async () => {
              const r = await sperreAdresse(email);
              setMeldung(r.ok ? "Gesperrt." : r.fehler);
              if (r.ok) setEmail("");
            })
          }
          className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary"
        >
          Sperren
        </button>
        {meldung && <span className="text-xs text-muted-foreground">{meldung}</span>}
      </div>
    </section>
  );
}

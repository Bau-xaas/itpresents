"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Globe, Phone, Search, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { CRM_SEGMENTE, websiteKurz, type LeadKandidat } from "@/lib/crm";
import { importiereLeads, sucheLeads } from "../actions";

type Kandidat = LeadKandidat & { schonImportiert: boolean };

export function ImportFormular() {
  const [segment, setSegment] = useState<string>("handwerk");
  const [ort, setOrt] = useState("");
  const [freitext, setFreitext] = useState("");
  const [kandidaten, setKandidaten] = useState<Kandidat[]>([]);
  const [suchbegriff, setSuchbegriff] = useState("");
  const [naechsteSeite, setNaechsteSeite] = useState<string | null>(null);
  const [auswahl, setAuswahl] = useState<Set<string>>(new Set());
  const [meldung, setMeldung] = useState<{ art: "ok" | "fehler"; text: string } | null>(null);
  const [laeuft, starte] = useTransition();

  const suchen = (weitere = false) =>
    starte(async () => {
      setMeldung(null);
      const r = await sucheLeads({ segment, ort, freitext, seite: weitere ? naechsteSeite : null });
      if (!r.ok) {
        setMeldung({ art: "fehler", text: r.fehler });
        return;
      }
      setSuchbegriff(r.suchbegriff);
      setNaechsteSeite(r.naechsteSeite);
      const neue = weitere ? [...kandidaten, ...r.leads] : r.leads;
      setKandidaten(neue);
      // Vorauswahl: alles, was noch nicht im CRM ist.
      setAuswahl(new Set(neue.filter((k) => !k.schonImportiert).map((k) => k.googlePlaceId)));
    });

  const importieren = () =>
    starte(async () => {
      const leads = kandidaten.filter((k) => auswahl.has(k.googlePlaceId));
      const r = await importiereLeads({ segment, suchbegriff, leads });
      if (!r.ok) {
        setMeldung({ art: "fehler", text: r.fehler });
        return;
      }
      setMeldung({ art: "ok", text: `${r.neu} neu importiert, ${r.aktualisiert} aufgefrischt.` });
      setKandidaten((alt) =>
        alt.map((k) => (auswahl.has(k.googlePlaceId) ? { ...k, schonImportiert: true } : k))
      );
      setAuswahl(new Set());
    });

  const umschalten = (id: string) =>
    setAuswahl((alt) => {
      const neu = new Set(alt);
      if (neu.has(id)) neu.delete(id);
      else neu.add(id);
      return neu;
    });

  return (
    <div>
      <label className="mb-4 flex flex-col gap-1.5 text-sm">
        <span className="text-xs font-medium text-muted-foreground">Branche</span>
        <select
          value={segment}
          onChange={(e) => setSegment(e.target.value)}
          className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm sm:w-[28rem]"
        >
          {CRM_SEGMENTE.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
              {s.suchbegriff ? ` – sucht „${s.suchbegriff}“` : ""}
            </option>
          ))}
        </select>
      </label>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          suchen(false);
        }}
        className="mb-6 flex flex-col gap-2 sm:flex-row"
      >
        <input
          value={ort}
          onChange={(e) => setOrt(e.target.value)}
          placeholder="Ort oder Region, z.B. Zofingen"
          className="flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-sm"
        />
        <input
          value={freitext}
          onChange={(e) => setFreitext(e.target.value)}
          placeholder={
            segment === "sonstiges" ? "Suchbegriff, z.B. Schreinerei" : "Eigener Suchbegriff (optional)"
          }
          className="flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={laeuft}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          <Search className="h-4 w-4" />
          {laeuft ? "Suche…" : "Bei Google suchen"}
        </button>
      </form>

      {meldung && (
        <p
          className={cn(
            "mb-4 rounded-xl px-4 py-3 text-sm",
            meldung.art === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          )}
        >
          {meldung.text}{" "}
          {meldung.art === "ok" && (
            <Link href="/admin/crm/leads" className="font-medium underline">
              Zur Liste
            </Link>
          )}
        </p>
      )}

      {kandidaten.length > 0 && (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {kandidaten.length} Treffer für «{suchbegriff}» · {auswahl.size} ausgewählt
            </p>
            <div className="flex gap-2">
              {naechsteSeite && (
                <button
                  type="button"
                  onClick={() => suchen(true)}
                  disabled={laeuft}
                  className="rounded-full border border-border px-4 py-2 text-sm hover:border-accent disabled:opacity-50"
                >
                  Weitere 20 laden
                </button>
              )}
              <button
                type="button"
                onClick={importieren}
                disabled={laeuft || auswahl.size === 0}
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {auswahl.size} importieren
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <ul className="divide-y divide-border">
              {kandidaten.map((k) => (
                <li key={k.googlePlaceId}>
                  <label className="flex cursor-pointer items-start gap-3 px-4 py-3 hover:bg-secondary/50">
                    <input
                      type="checkbox"
                      checked={auswahl.has(k.googlePlaceId)}
                      onChange={() => umschalten(k.googlePlaceId)}
                      className="mt-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {k.name}
                        {k.schonImportiert && (
                          <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                            schon im CRM
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {[k.googleKategorie, k.adresse].filter(Boolean).join(" · ")}
                      </p>
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        {k.telefon && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" /> {k.telefon}
                          </span>
                        )}
                        {k.website && (
                          <span className="inline-flex items-center gap-1">
                            <Globe className="h-3 w-3" /> {websiteKurz(k.website)}
                          </span>
                        )}
                        {k.googleBewertung != null && (
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3" /> {k.googleBewertung.toFixed(1)} ({k.googleBewertungen ?? 0})
                          </span>
                        )}
                      </p>
                    </div>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

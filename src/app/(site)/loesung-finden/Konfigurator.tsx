"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { Icon } from "@/components/Icon";
import { leseHerkunft } from "@/lib/herkunft";

type B = { slug: string; name: string; icon: string; loesungen: string[] };
type L = { slug: string; name: string; icon: string; kurz: string };

const GROESSEN = ["1–9 Mitarbeitende", "10–49 Mitarbeitende", "50–249 Mitarbeitende", "250+ Mitarbeitende"];
const ZEITRAHMEN = ["So schnell wie möglich", "In 1–3 Monaten", "In 3–6 Monaten", "Erst informieren"];

export function Konfigurator({ branchen, loesungen }: { branchen: B[]; loesungen: L[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const startBranche = branchen.some((b) => b.slug === sp.get("branche")) ? sp.get("branche")! : "";
  const startLoesung = loesungen.some((l) => l.slug === sp.get("loesung")) ? [sp.get("loesung")!] : [];

  const [schritt, setSchritt] = useState(startBranche ? 2 : 1);
  const [branche, setBranche] = useState(startBranche);
  const [andereBranche, setAndereBranche] = useState("");
  const [gewaehlt, setGewaehlt] = useState<string[]>(startLoesung);
  const [form, setForm] = useState({ firma: "", name: "", email: "", telefon: "", ort: "", groesse: "", zeitrahmen: "", beschreibung: "", website: "", einwilligung: false });
  const [status, setStatus] = useState<"idle" | "senden" | "fehler">("idle");
  const [fehler, setFehler] = useState("");

  const empfohlen = useMemo(() => branchen.find((b) => b.slug === branche)?.loesungen ?? [], [branche, branchen]);
  const sortiert = useMemo(
    () => [...loesungen].sort((a, b) => Number(empfohlen.includes(b.slug)) - Number(empfohlen.includes(a.slug))),
    [loesungen, empfohlen],
  );

  function toggle(slug: string) {
    setGewaehlt((g) => (g.includes(slug) ? g.filter((x) => x !== slug) : [...g, slug]));
  }

  async function absenden(e: React.FormEvent) {
    e.preventDefault();
    setStatus("senden");
    setFehler("");
    try {
      const res = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, branche, andereBranche, loesungen: gewaehlt, herkunft: leseHerkunft() }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.fehler ?? "Senden fehlgeschlagen.");
      }
      router.push("/danke");
    } catch (err) {
      setStatus("fehler");
      setFehler(err instanceof Error ? err.message : "Senden fehlgeschlagen.");
    }
  }

  const feld = "w-full rounded-xl border border-line bg-white px-4 py-3 text-navy placeholder:text-ink/60 focus:border-cyan focus:outline-none";

  return (
    <div className="mx-auto max-w-5xl">
      <ol className="mb-8 grid grid-cols-3 gap-2 text-sm font-semibold" aria-label="Fortschritt">
        {["Branche", "Bedarf", "Kontakt"].map((t, i) => (
          <li key={t} className={`rounded-full px-4 py-2 text-center ${schritt === i + 1 ? "bg-navy text-white" : schritt > i + 1 ? "bg-cyan text-navy" : "bg-white text-ink"}`} aria-current={schritt === i + 1 ? "step" : undefined}>
            {i + 1} · {t}
          </li>
        ))}
      </ol>

      {schritt === 1 && (
        <section aria-labelledby="s1">
          <h2 id="s1" className="font-display text-2xl font-bold">In welcher Branche sind Sie tätig?</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {branchen.map((b) => (
              <li key={b.slug}>
                <button
                  type="button"
                  onClick={() => { setBranche(b.slug); setSchritt(2); }}
                  className={`card flex h-full w-full items-center gap-3 p-4 text-left transition hover:border-cyan ${branche === b.slug ? "border-cyan bg-cyan-soft" : ""}`}
                  aria-pressed={branche === b.slug}
                >
                  <Icon name={b.icon} className="h-5 w-5 shrink-0 text-teal" />
                  <span className="font-semibold leading-tight">{b.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input className={feld} placeholder="Andere Branche – bitte nennen" value={andereBranche} onChange={(e) => setAndereBranche(e.target.value)} maxLength={80} />
            <button type="button" className="btn btn-dark shrink-0" disabled={!andereBranche.trim()} onClick={() => { setBranche("andere"); setSchritt(2); }}>
              Weiter <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {schritt === 2 && (
        <section aria-labelledby="s2">
          <h2 id="s2" className="font-display text-2xl font-bold">Was brauchen Sie? <span className="text-base font-normal text-ink">(mehrere möglich)</span></h2>
          {empfohlen.length > 0 && <p className="mt-2 text-ink">Für Ihre Branche besonders gefragt: oben markiert.</p>}
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sortiert.map((l) => {
              const an = gewaehlt.includes(l.slug);
              return (
                <li key={l.slug}>
                  <button type="button" onClick={() => toggle(l.slug)} aria-pressed={an}
                    className={`card relative flex h-full w-full flex-col gap-2 p-5 text-left transition hover:border-cyan ${an ? "border-cyan bg-cyan-soft" : ""}`}>
                    <span className="flex items-center gap-2">
                      <Icon name={l.icon} className="h-5 w-5 text-teal" />
                      <span className="font-display font-bold">{l.name}</span>
                    </span>
                    <span className="text-sm text-ink">{l.kurz}</span>
                    {empfohlen.includes(l.slug) && <span className="text-xs font-semibold uppercase tracking-wider text-teal">Empfohlen</span>}
                    {an && <Check className="absolute right-4 top-4 h-5 w-5 text-teal" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-8 flex justify-between">
            <button type="button" className="btn btn-ghost text-navy" onClick={() => setSchritt(1)}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Zurück</button>
            <button type="button" className="btn btn-dark" disabled={gewaehlt.length === 0} onClick={() => setSchritt(3)}>
              Weiter <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {schritt === 3 && (
        <form onSubmit={absenden} aria-labelledby="s3" className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <h2 id="s3" className="font-display text-2xl font-bold">Wie erreichen wir Sie?</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1"><span className="text-sm font-semibold">Firma *</span><input required maxLength={120} className={feld} value={form.firma} onChange={(e) => setForm({ ...form, firma: e.target.value })} autoComplete="organization" /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Ihr Name *</span><input required maxLength={120} className={feld} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">E-Mail *</span><input required type="email" maxLength={160} className={feld} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Telefon</span><input type="tel" maxLength={40} className={feld} value={form.telefon} onChange={(e) => setForm({ ...form, telefon: e.target.value })} autoComplete="tel" /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Ort</span><input maxLength={80} className={feld} value={form.ort} onChange={(e) => setForm({ ...form, ort: e.target.value })} autoComplete="address-level2" /></label>
              <label className="space-y-1"><span className="text-sm font-semibold">Unternehmensgrösse</span>
                <select className={feld} value={form.groesse} onChange={(e) => setForm({ ...form, groesse: e.target.value })}>
                  <option value="">Bitte wählen</option>{GROESSEN.map((g) => <option key={g}>{g}</option>)}
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2"><span className="text-sm font-semibold">Zeitrahmen</span>
                <select className={feld} value={form.zeitrahmen} onChange={(e) => setForm({ ...form, zeitrahmen: e.target.value })}>
                  <option value="">Bitte wählen</option>{ZEITRAHMEN.map((z) => <option key={z}>{z}</option>)}
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2"><span className="text-sm font-semibold">Was soll besser werden?</span>
                <textarea rows={5} maxLength={3000} className={feld} placeholder="Beschreiben Sie kurz Ihren heutigen Ablauf und was Sie stört." value={form.beschreibung} onChange={(e) => setForm({ ...form, beschreibung: e.target.value })} />
              </label>
              {/* Honigtopf gegen Bots */}
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
            <label className="flex gap-3 text-sm text-ink">
              <input type="checkbox" className="mt-1 h-4 w-4" checked={form.einwilligung} onChange={(e) => setForm({ ...form, einwilligung: e.target.checked })} />
              Ich möchte gelegentlich Neuigkeiten und Praxisbeispiele per E-Mail erhalten (jederzeit abbestellbar).
            </label>
            {status === "fehler" && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{fehler}</p>}
            <div className="flex justify-between">
              <button type="button" className="btn btn-ghost text-navy" onClick={() => setSchritt(2)}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Zurück</button>
              <button type="submit" className="btn btn-primary text-lg" disabled={status === "senden"}>
                {status === "senden" ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : null} Mockup anfragen
              </button>
            </div>
            <p className="text-xs text-ink">Mit dem Absenden akzeptieren Sie unsere <a className="underline" href="/datenschutz">Datenschutzerklärung</a>.</p>
          </div>
          <aside className="h-fit rounded-2xl bg-navy p-6 text-white">
            <p className="eyebrow">Ihre Auswahl</p>
            <p className="font-display mt-3 text-xl font-bold">
              {branche === "andere" ? andereBranche : branchen.find((b) => b.slug === branche)?.name}
            </p>
            <ul className="mt-4 space-y-2">
              {gewaehlt.map((s) => (
                <li key={s} className="flex gap-2 text-mist"><Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan" aria-hidden="true" /> {loesungen.find((l) => l.slug === s)?.name}</li>
              ))}
            </ul>
            <hr className="my-5 border-white/10" />
            <p className="text-sm text-mist">Nächster Schritt: kurzes Gespräch (15 Min.), danach Fixpreis-Offerte für Ihr Mockup.</p>
          </aside>
        </form>
      )}
    </div>
  );
}

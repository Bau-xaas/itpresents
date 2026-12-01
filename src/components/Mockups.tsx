import { Bell, CalendarCheck, Check, FileText, LayoutDashboard, Search, Users } from "lucide-react";

/* Gezeichnete Produkt-Ansichten: zeigen, wie Lösungen aussehen – ohne Stockfotos. Beispieldaten. */

export function DashboardMockup({ className = "" }: { className?: string }) {
  const balken = [38, 52, 44, 61, 58, 72, 66, 84, 78, 92, 86, 97];
  return (
    <div className={`overflow-hidden rounded-2xl border border-white/10 bg-[#0e1428] shadow-2xl shadow-black/40 ${className}`} aria-hidden="true">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 truncate rounded-md bg-white/5 px-3 py-1 text-[11px] text-mist">portal.ihre-firma.ch/cockpit</span>
      </div>
      <div className="grid grid-cols-[120px_1fr] text-white">
        <div className="hidden flex-col gap-1 border-r border-white/10 p-3 text-[11px] text-mist sm:flex">
          {[{ i: LayoutDashboard, t: "Cockpit", a: true }, { i: FileText, t: "Aufträge" }, { i: Users, t: "Kunden" }, { i: CalendarCheck, t: "Termine" }].map(({ i: I, t, a }) => (
            <span key={t} className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${a ? "bg-cyan/15 text-cyan" : ""}`}>
              <I className="h-3.5 w-3.5" /> {t}
            </span>
          ))}
        </div>
        <div className="col-span-2 p-4 sm:col-span-1">
          <div className="flex items-center justify-between">
            <p className="font-display text-sm font-bold">Guten Morgen</p>
            <span className="flex items-center gap-1.5 rounded-md bg-white/5 px-2 py-1 text-[10px] text-mist"><Search className="h-3 w-3" /> Suchen</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[{ k: "Offene Aufträge", v: "24" }, { k: "Umsatz Monat", v: "CHF 86k" }, { k: "Antwortzeit", v: "2,1 h" }].map((x) => (
              <div key={x.k} className="rounded-lg bg-white/5 p-2.5">
                <p className="text-[9px] uppercase tracking-wider text-mist">{x.k}</p>
                <p className="font-display mt-1 text-base font-bold">{x.v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-lg bg-white/5 p-3">
            <p className="text-[10px] text-mist">Aufträge pro Monat</p>
            <div className="mt-2 flex h-20 items-end gap-1.5">
              {balken.map((h, i) => (
                <span key={i} className={`flex-1 rounded-t-sm ${i === balken.length - 1 ? "bg-cyan" : "bg-gradient-to-t from-violet/50 to-cyan/70"}`} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            {[["Offerte freigegeben", "bg-cyan"], ["Neue Schadenmeldung", "bg-violet"], ["Rechnung bezahlt", "bg-cyan"]].map(([t, c]) => (
              <div key={t} className="flex items-center gap-2 rounded-md bg-white/[.03] px-2.5 py-1.5 text-[11px]">
                <span className={`h-1.5 w-1.5 rounded-full ${c}`} /> {t}
                <span className="ml-auto text-mist">heute</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhoneMockup({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto w-[260px] rounded-[2.6rem] border border-white/15 bg-navy p-2.5 shadow-2xl shadow-black/40 ${className}`} aria-hidden="true">
      <div className="relative overflow-hidden rounded-[2.1rem] bg-gradient-to-b from-[#121a33] to-[#0a0f1f] px-4 pb-6 pt-9 text-white">
        <span className="absolute left-1/2 top-2.5 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
        <div className="glass flex items-start gap-2.5 rounded-2xl p-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-cyan text-navy"><Bell className="h-4 w-4" /></span>
          <div className="text-[11px] leading-tight">
            <p className="font-semibold">Ihr Termin morgen</p>
            <p className="text-mist">Do, 09:30 · bestätigt</p>
          </div>
        </div>
        <p className="font-display mt-5 text-lg font-bold">Hallo Anna</p>
        <p className="text-[11px] text-mist">3 offene Punkte</p>
        <div className="mt-3 space-y-2">
          {["Rapport unterschreiben", "Fotos hochladen", "Material bestellt"].map((t, i) => (
            <div key={t} className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5 text-xs">
              <span className={`grid h-5 w-5 place-items-center rounded-full ${i === 2 ? "bg-cyan text-navy" : "border border-white/25"}`}>
                {i === 2 && <Check className="h-3 w-3" />}
              </span>
              <span className={i === 2 ? "text-mist line-through" : ""}>{t}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-gradient-to-br from-cyan to-violet p-[1px]">
          <div className="rounded-[15px] bg-navy-2 p-3">
            <p className="text-[10px] uppercase tracking-wider text-mist">Offene Rechnung</p>
            <div className="mt-1 flex items-center justify-between">
              <p className="font-display whitespace-nowrap text-base font-bold">CHF 480.–</p>
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-navy">Bezahlen</span>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-5 h-1 w-24 rounded-full bg-white/30" />
      </div>
    </div>
  );
}

export function KalenderMockup({ className = "" }: { className?: string }) {
  const slots = ["08:00", "09:30", "11:00", "13:30", "15:00", "16:30"];
  return (
    <div className={`rounded-2xl border border-line bg-white p-4 shadow-xl shadow-navy/5 ${className}`} aria-hidden="true">
      <div className="flex items-center justify-between">
        <p className="font-display text-sm font-bold">Termin wählen</p>
        <p className="text-xs text-ink">Dezember</p>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[11px]">
        {["Mo 8", "Di 9", "Mi 10", "Do 11", "Fr 12"].map((d, i) => (
          <span key={d} className={`rounded-lg py-1.5 ${i === 3 ? "bg-navy font-semibold text-white" : "bg-paper text-ink"}`}>{d}</span>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px]">
        {slots.map((s, i) => (
          <span key={s} className={`rounded-lg border py-1.5 text-center ${i === 1 ? "border-teal bg-cyan-soft font-semibold text-teal" : i === 4 ? "border-line text-ink/40 line-through" : "border-line text-ink"}`}>{s}</span>
        ))}
      </div>
    </div>
  );
}

export function CrmMockup({ className = "" }: { className?: string }) {
  const spalten = [
    { t: "Neu", farbe: "bg-violet", karten: ["Malerei Keller", "Praxis am See"] },
    { t: "Offerte", farbe: "bg-cyan", karten: ["Garage Meier"] },
    { t: "Gewonnen", farbe: "bg-teal", karten: ["Treuhand Rüegg"] },
  ];
  return (
    <div className={`rounded-2xl border border-line bg-white p-4 shadow-xl shadow-navy/5 ${className}`} aria-hidden="true">
      <p className="font-display text-sm font-bold">Pipeline</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {spalten.map((s) => (
          <div key={s.t} className="rounded-xl bg-paper p-2">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink">
              <span className={`h-1.5 w-1.5 rounded-full ${s.farbe}`} /> {s.t}
            </p>
            <div className="mt-2 space-y-1.5">
              {s.karten.map((k) => (
                <div key={k} className="rounded-lg bg-white p-2 text-[11px] font-semibold shadow-sm">{k}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function KiMockup({ className = "" }: { className?: string }) {
  return (
    <div className={`space-y-2 rounded-2xl border border-white/10 bg-navy-2 p-4 text-[12px] text-white shadow-xl ${className}`} aria-hidden="true">
      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-white/10 px-3 py-2">Erstelle die Offerte für Garage Meier aus der E-Mail.</div>
      <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-sm bg-gradient-to-br from-cyan/25 to-violet/25 px-3 py-2">
        Offerte erstellt: 6 Positionen, CHF 4&apos;860.–. Soll ich sie zur Freigabe senden?
      </div>
      <div className="flex gap-1.5 pt-1">
        <span className="rounded-full bg-cyan px-2.5 py-1 text-[11px] font-semibold text-navy">Freigeben</span>
        <span className="rounded-full border border-white/20 px-2.5 py-1 text-[11px]">Anpassen</span>
      </div>
    </div>
  );
}

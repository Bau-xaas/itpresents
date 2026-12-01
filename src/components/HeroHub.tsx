"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { BarChart3, CheckCircle2, ClipboardList, Code2, LifeBuoy, ShieldCheck, Smartphone, Sparkles, Users } from "lucide-react";
import { LogoMark } from "./Logo";

const INNEN = [
  { icon: ClipboardList, t: "Analyse" },
  { icon: Users, t: "Projektleitung" },
  { icon: ShieldCheck, t: "Qualität" },
];
const AUSSEN = [
  { icon: Code2, t: "Partner-Teams" },
  { icon: Smartphone, t: "Apps" },
  { icon: BarChart3, t: "Dashboards" },
  { icon: Sparkles, t: "KI" },
  { icon: LifeBuoy, t: "Betrieb" },
];

function Ring({
  eintraege, radius, dauer, rueckwaerts = false,
}: { eintraege: typeof INNEN; radius: number; dauer: number; rueckwaerts?: boolean }) {
  const dreh = `orbit ${dauer}s linear infinite${rueckwaerts ? " reverse" : ""}`;
  const gegen = `orbit ${dauer}s linear infinite${rueckwaerts ? "" : " reverse"}`;
  return (
    <div className="absolute inset-0" style={{ animation: dreh }}>
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/15"
        style={{ width: radius * 2, height: radius * 2 }}
      />
      {eintraege.map(({ icon: I, t }, i) => {
        const w = (i / eintraege.length) * Math.PI * 2 - Math.PI / 2;
        return (
          <div
            key={t}
            className="absolute left-1/2 top-1/2"
            style={{ transform: `translate(${Math.cos(w) * radius}px, ${Math.sin(w) * radius}px)` }}
          >
            <div className="-translate-x-1/2 -translate-y-1/2">
              <div style={{ animation: gegen }}>
                <span className="glass flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-black/20">
                  <I className="h-3.5 w-3.5 text-cyan" aria-hidden="true" /> {t}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Interaktive Grafik im Hero: Sie in der Mitte, alles andere kreist um Ihren Ansprechpartner. */
export function HeroHub() {
  const ruhig = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const tx = useTransform(sx, (v) => v * 24);
  const ty = useTransform(sy, (v) => v * 24);
  const tx2 = useTransform(sx, (v) => v * -36);
  const ty2 = useTransform(sy, (v) => v * -36);

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[520px] select-none"
      aria-hidden="true"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      {/* Leuchten */}
      <div className="absolute inset-[18%] rounded-full bg-gradient-to-br from-cyan/40 to-violet/40 blur-3xl animate-aurora" />

      <motion.div className="absolute inset-0" style={ruhig ? undefined : { x: tx, y: ty }}>
        <div className="absolute inset-0 scale-[.62] sm:scale-100">
          <Ring eintraege={AUSSEN} radius={210} dauer={110} rueckwaerts />
          <Ring eintraege={INNEN} radius={125} dauer={70} />
        </div>
      </motion.div>

      {/* Zentrum */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute inset-0 rounded-full bg-cyan/40 animate-pulse-ring" />
        <span className="absolute inset-0 rounded-full bg-violet/30 animate-pulse-ring [animation-delay:1.3s]" />
        <div className="relative grid h-28 w-28 place-items-center rounded-full border border-white/15 bg-navy-2/90 shadow-2xl shadow-cyan/20 backdrop-blur sm:h-32 sm:w-32">
          <div className="flex flex-col items-center">
            <LogoMark className="h-11 w-11" />
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">Ihr SPOC</span>
          </div>
        </div>
      </div>

      {/* Schwebende Karten */}
      <motion.div className="absolute -left-2 bottom-[8%] sm:left-0" style={ruhig ? undefined : { x: tx2, y: ty2 }}>
        <div className="glass animate-float rounded-2xl p-3.5 pr-5 shadow-2xl shadow-black/30">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan text-navy"><CheckCircle2 className="h-5 w-5" /></span>
            <div>
              <p className="text-sm font-semibold text-white">Mockup freigegeben</p>
              <p className="text-xs text-mist">Klickbarer Prototyp · in Tagen</p>
            </div>
          </div>
        </div>
      </motion.div>
      <motion.div className="absolute -right-2 top-[6%] sm:right-0" style={ruhig ? undefined : { x: tx2, y: ty2 }}>
        <div className="glass animate-float rounded-2xl p-3.5 shadow-2xl shadow-black/30 [animation-delay:-3s]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-mist">Release 1.2</p>
          <div className="mt-2 flex items-end gap-1">
            {[40, 65, 50, 80, 72, 95].map((h, i) => (
              <span key={i} className="w-2.5 rounded-sm bg-gradient-to-t from-cyan to-violet" style={{ height: h * 0.4 }} />
            ))}
          </div>
          <p className="mt-2 text-xs font-semibold text-cyan">Getestet &amp; abgenommen</p>
        </div>
      </motion.div>
    </div>
  );
}

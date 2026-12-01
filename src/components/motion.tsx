"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import {
  animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
  type Variants,
} from "motion/react";

/** Weiches Scrollen (Lenis) und Maus-Lichtkegel für alle `.spotlight`-Elemente. */
export function SmoothScroll() {
  useEffect(() => {
    const ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = ruhig ? null : new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });

    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(".spotlight") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      lenis?.destroy();
    };
  }, []);
  return null;
}

/** Blendet Inhalte beim Hineinscrollen weich ein. */
export function Reveal({
  children, delay = 0, y = 28, className, as = "div",
}: { children: React.ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "section" | "span" }) {
  const ruhig = useReducedMotion();
  const M = motion[as];
  return (
    <M
      className={className}
      initial={ruhig ? false : { opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </M>
  );
}

const liste: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const eintrag: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

/** Liste, deren Einträge nacheinander erscheinen. */
export function Stagger({ children, className, as = "ul" }: { children: React.ReactNode; className?: string; as?: "ul" | "ol" | "div" }) {
  const ruhig = useReducedMotion();
  const M = motion[as];
  return (
    <M className={className} variants={liste} initial={ruhig ? false : "hidden"} whileInView="show" viewport={{ once: true, margin: "-40px" }}>
      {children}
    </M>
  );
}

export function StaggerItem({ children, className, as = "li" }: { children: React.ReactNode; className?: string; as?: "li" | "div" }) {
  const M = motion[as];
  return (
    <M className={className} variants={eintrag}>
      {children}
    </M>
  );
}

/** Titel, dessen Wörter einzeln einfliegen. Teile mit `akzent` erhalten Serif + Verlauf. */
export function WortTitel({
  teile, className, as = "h1",
}: { teile: { text: string; akzent?: boolean }[]; className?: string; as?: "h1" | "h2" }) {
  const ruhig = useReducedMotion();
  const M = motion[as];
  let i = 0;
  return (
    <M className={className} initial={ruhig ? false : "hidden"} animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}>
      {teile.map((t, ti) => (
        <span key={ti} className={t.akzent ? "accent-serif block pr-1" : undefined}>
          {t.text.split(" ").filter(Boolean).map((w) => (
            <span key={i++} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
              <motion.span
                className={t.akzent ? "text-gradient inline-block pr-[0.06em]" : "inline-block"}
                variants={{ hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } } }}
              >
                {w}&nbsp;
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </M>
  );
}

/** Zahl, die beim Sichtbarwerden hochzählt. */
export function Zaehler({ bis, suffix = "", className }: { bis: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const sichtbar = useInView(ref, { once: true });
  useEffect(() => {
    if (!sichtbar || !ref.current) return;
    const el = ref.current;
    const c = animate(0, bis, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = `${Math.round(v)}${suffix}`) });
    return () => c.stop();
  }, [sichtbar, bis, suffix]);
  return <span ref={ref} className={className}>{`${bis}${suffix}`}</span>;
}

/** Leichtes 3D-Kippen zur Maus hin (für Mockups). */
export function Kippen({ children, className, staerke = 8 }: { children: React.ReactNode; className?: string; staerke?: number }) {
  const ruhig = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [staerke, -staerke]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-staerke, staerke]), { stiffness: 150, damping: 18 });
  return (
    <motion.div
      className={className}
      style={ruhig ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width - 0.5);
        y.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.div>
  );
}

/** Senkrechte Fortschrittslinie, die sich beim Scrollen füllt. */
export function ScrollLinie({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return (
    <div ref={ref} className={className} aria-hidden="true">
      <div className="absolute inset-0 rounded-full bg-line" />
      <motion.div className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-cyan to-violet" style={{ scaleY }} />
    </div>
  );
}

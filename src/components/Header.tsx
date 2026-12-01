"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { NAV, SITE } from "@/lib/site";
import { Logo } from "./Logo";

export function Header() {
  const pfad = usePathname();
  const [gescrollt, setGescrollt] = useState(false);
  const [offen, setOffen] = useState(false);

  useEffect(() => {
    const onScroll = () => setGescrollt(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOffen(false), [pfad]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div
        className={`container-x flex h-14 items-center justify-between gap-4 rounded-full transition-all duration-500 ${
          gescrollt || offen
            ? "max-w-[1180px] border border-white/10 bg-navy/85 shadow-2xl shadow-black/20 backdrop-blur-xl"
            : "border border-white/10 bg-navy/90 backdrop-blur-md"
        }`}
      >
        <Link href="/" className="shrink-0" aria-label={`${SITE.name} Startseite`}>
          <Logo />
        </Link>
        <nav aria-label="Hauptnavigation" className="hidden items-center gap-1 text-sm md:flex">
          {NAV.map((n) => {
            const aktiv = pfad.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`relative rounded-full px-3.5 py-2 transition-colors ${aktiv ? "text-white" : "text-mist hover:text-white"}`}
              >
                {aktiv && <motion.span layoutId="nav-aktiv" className="absolute inset-0 -z-10 rounded-full bg-white/10" />}
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/loesung-finden" className="btn btn-primary hidden px-4 py-2 text-sm sm:inline-flex">
            Mockup anfragen <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10 md:hidden"
            aria-label={offen ? "Menü schliessen" : "Menü öffnen"}
            aria-expanded={offen}
            onClick={() => setOffen((o) => !o)}
          >
            {offen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {offen && (
          <motion.nav
            aria-label="Navigation mobil"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-2 max-w-[1180px] rounded-3xl border border-white/10 bg-navy/95 p-3 shadow-2xl backdrop-blur-xl md:hidden"
          >
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block rounded-2xl px-4 py-3 text-lg font-semibold text-white hover:bg-white/5">
                {n.label}
              </Link>
            ))}
            <Link href="/loesung-finden" className="btn btn-primary mt-2 w-full justify-center">
              Mockup anfragen <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

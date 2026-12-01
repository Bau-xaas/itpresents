import { useId } from "react";

/**
 * Bildmarke «Signal»: Ein Knotenpunkt (Sie haben einen Ansprechpartner),
 * von dem drei Wellen ausgehen (Analyse, Umsetzung, Betrieb).
 * Weiterentwicklung des alten Logos mit Zentrum und Pfeilen.
 */
export function LogoMark({ className, tile = false }: { className?: string; tile?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={`g${id}`} x1="4" y1="34" x2="36" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#34E5C4" />
          <stop offset="1" stopColor="#8B7CFF" />
        </linearGradient>
      </defs>
      {tile && <rect width="40" height="40" rx="11" fill="#0A0F1F" />}
      <circle cx="12" cy="20" r="5" fill={`url(#g${id})`} />
      <path d="M19.1 13.2a10 10 0 0 1 0 13.6" stroke={`url(#g${id})`} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M23.6 9a16 16 0 0 1 0 22" stroke={`url(#g${id})`} strokeWidth="3.2" strokeLinecap="round" opacity=".8" />
      <path d="M28.1 4.8a22 22 0 0 1 0 30.4" stroke={`url(#g${id})`} strokeWidth="3.2" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

export function Logo({ className = "", dunkel = true }: { className?: string; dunkel?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-8 w-8" />
      <span className={`font-display text-[1.35rem] font-bold leading-none tracking-[-0.04em] ${dunkel ? "text-white" : "text-navy"}`}>
        it<span className={dunkel ? "text-cyan" : "text-teal"}>.</span>presents
      </span>
    </span>
  );
}

import Link from "next/link";
import { SITE } from "@/lib/site";
import { BRANCHEN } from "@/lib/branchen";
import { LOESUNGEN } from "@/lib/loesungen";
import { LinkedInIcon } from "./Icon";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="on-dark relative overflow-hidden bg-navy text-mist">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/50 to-transparent" />
      <div className="container-x grid gap-10 pb-10 pt-20 md:grid-cols-4">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm">{SITE.claim}</p>
          <p className="text-sm">
            {SITE.inhaber}
            <br />
            {SITE.ort}, {SITE.region}
            <br />
            {SITE.email}
            <br />
            {SITE.telefon}
          </p>
          {SITE.social.linkedin && (
            <a href={SITE.social.linkedin} className="inline-flex items-center gap-2 text-sm hover:text-white" rel="noopener" target="_blank">
              <LinkedInIcon className="h-4 w-4" /> LinkedIn
            </a>
          )}
        </div>
        <div>
          <p className="eyebrow mb-3">Branchen</p>
          <ul className="space-y-1.5 text-sm">
            {BRANCHEN.slice(0, 12).map((b) => (
              <li key={b.slug}><Link className="hover:text-white" href={`/branchen/${b.slug}`}>{b.name}</Link></li>
            ))}
            <li><Link className="font-semibold text-white" href="/branchen">Alle {BRANCHEN.length} Branchen →</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3">Lösungen</p>
          <ul className="space-y-1.5 text-sm">
            {LOESUNGEN.map((l) => (
              <li key={l.slug}><Link className="hover:text-white" href={`/loesungen/${l.slug}`}>{l.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3">Unternehmen</p>
          <ul className="space-y-1.5 text-sm">
            <li><Link className="hover:text-white" href="/apps">Apps für iOS &amp; Android</Link></li>
            <li><Link className="hover:text-white" href="/vorgehen">Vorgehen &amp; Lieferung</Link></li>
            <li><Link className="hover:text-white" href="/ratgeber">Ratgeber</Link></li>
            <li><Link className="hover:text-white" href="/ueber-uns">Über uns</Link></li>
            <li><Link className="hover:text-white" href="/loesung-finden">Mockup anfragen</Link></li>
            <li><Link className="hover:text-white" href="/impressum">Impressum</Link></li>
            <li><Link className="hover:text-white" href="/datenschutz">Datenschutz</Link></li>
          </ul>
        </div>
      </div>
      <p aria-hidden="true" className="font-display pointer-events-none select-none text-center text-[17vw] font-bold leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.08)] lg:text-[13rem]">
        it-presents
      </p>
      <div className="border-t border-white/10 py-5 text-center text-xs">
        © {new Date().getFullYear()} {SITE.name} · Individuelle Software für Schweizer KMU
      </div>
    </footer>
  );
}

import Link from "next/link";
import Image from "next/image";
import { NAV, SITE } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy/95 text-white backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" aria-label={`${SITE.name} Startseite`}>
          <Image src="/icon.png" alt="" width={36} height={36} className="rounded-md" priority />
          <span className="font-display text-lg font-bold tracking-wide">{SITE.name}</span>
        </Link>
        <nav aria-label="Hauptnavigation" className="hidden items-center gap-7 text-sm md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-mist hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/loesung-finden" className="btn btn-primary px-4 py-2 text-sm">
          Mockup anfragen
        </Link>
      </div>
      <nav aria-label="Navigation mobil" className="container-x flex gap-5 overflow-x-auto pb-3 text-sm md:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="whitespace-nowrap text-mist hover:text-white">
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

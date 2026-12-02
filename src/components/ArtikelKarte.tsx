import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { datumLesbar, type Artikel } from "@/lib/ratgeber";

export function ArtikelKarte({ a, gross = false }: { a: Artikel; gross?: boolean }) {
  return (
    <Link
      href={`/ratgeber/${a.slug}`}
      className={`card spotlight group flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1 hover:border-teal/40 hover:shadow-xl hover:shadow-navy/5 ${gross ? "md:p-10" : ""}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-cyan-soft px-3 py-1 text-xs font-semibold text-teal">{a.kategorie}</span>
        <span className="grid h-10 w-10 place-items-center rounded-full bg-paper text-teal transition duration-300 group-hover:rotate-45 group-hover:bg-navy group-hover:text-cyan">
          <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <h3 className={`font-display mt-5 font-bold leading-tight ${gross ? "text-3xl md:text-4xl" : "text-xl"}`}>{a.titel}</h3>
      <p className={`mt-3 text-ink ${gross ? "max-w-2xl text-lg" : ""}`}>{a.beschreibung}</p>
      <p className="mt-auto flex items-center gap-3 pt-6 text-sm text-ink">
        <time dateTime={a.datum}>{datumLesbar(a.datum)}</time>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden="true" /> {a.lesezeit} Min.</span>
        {a.entwurf && <span className="rounded-full bg-violet-soft px-2 py-0.5 text-xs font-semibold text-violet">Entwurf</span>}
      </p>
    </Link>
  );
}

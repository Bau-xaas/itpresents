import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Impressum", alternates: { canonical: "/impressum" }, robots: { index: false } };

export default function Impressum() {
  return (
    <div className="container-x max-w-3xl py-16">
      <h1 className="font-display text-4xl font-bold">Impressum</h1>
      <div className="mt-8 space-y-4 text-ink">
        <p>
          <strong className="text-navy">{SITE.name}</strong>
          <br />
          {SITE.inhaber}
          <br />
          [Strasse Nr.]
          <br />
          [PLZ] {SITE.ort}, Schweiz
        </p>
        <p>
          E-Mail: {SITE.email}
          <br />
          Telefon: {SITE.telefon}
        </p>
        <p>[Rechtsform, UID-Nummer und Handelsregistereintrag ergänzen, sobald vorhanden.]</p>
      </div>
    </div>
  );
}

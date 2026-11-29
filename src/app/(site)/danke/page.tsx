import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = { title: "Danke für Ihre Anfrage", robots: { index: false } };

export default function Danke() {
  return (
    <div className="container-x max-w-2xl py-24 text-center">
      <CheckCircle2 className="mx-auto h-16 w-16 text-teal" aria-hidden="true" />
      <h1 className="font-display mt-6 text-4xl font-bold">Danke – Ihre Anfrage ist bei uns.</h1>
      <p className="mt-4 text-lg text-ink">
        Wir melden uns innert eines Arbeitstags für ein kurzes Gespräch. Danach erhalten Sie die Fixpreis-Offerte für Ihr Mockup.
      </p>
      <Link href="/branchen" className="btn btn-dark mt-8">Weitere Branchen ansehen</Link>
    </div>
  );
}

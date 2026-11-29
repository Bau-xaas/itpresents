import type { Metadata } from "next";
import { pruefeAbmeldeToken } from "@/lib/abmelde-token";
import { SITE } from "@/lib/site";
import { AbmeldeKnopf } from "./abmelde-knopf";

export const metadata: Metadata = { title: "Abmelden", robots: { index: false } };
export const dynamic = "force-dynamic";

// Abmeldung aus Kampagnen-Mails. Erst der Knopf meldet ab -- so lösen
// Link-Vorschauen von Mailprogrammen keine Abmeldung aus.
export default async function AbmeldenPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const email = pruefeAbmeldeToken(t);
  return (
    <div className="container-x max-w-lg py-20">
      <h1 className="font-display mb-4 text-3xl font-bold">Keine weiteren Mails</h1>
      {email && t ? (
        <div className="flex flex-col gap-5 text-ink">
          <p>
            Möchten Sie <strong className="text-navy">{email}</strong> abmelden? Sie erhalten danach keine Mails mehr von{" "}
            {SITE.name}.
          </p>
          <AbmeldeKnopf token={t} />
        </div>
      ) : (
        <p className="text-ink">Dieser Link ist ungültig. Schreiben Sie uns kurz, dann tragen wir Sie von Hand aus: {SITE.email}</p>
      )}
    </div>
  );
}

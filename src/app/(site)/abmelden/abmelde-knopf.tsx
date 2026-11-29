"use client";

import { useState, useTransition } from "react";
import { meldeAb } from "./actions";

export function AbmeldeKnopf({ token }: { token: string }) {
  const [laeuft, starte] = useTransition();
  const [fertig, setFertig] = useState<boolean | null>(null);
  if (fertig === true) return <p className="text-navy">Sie sind abgemeldet und erhalten keine weiteren Mails von uns.</p>;
  if (fertig === false) return <p className="text-red-700">Der Link ist ungültig. Bitte schreiben Sie uns kurz.</p>;
  return (
    <button
      type="button"
      disabled={laeuft}
      onClick={() => starte(async () => setFertig(await meldeAb(token)))}
      className="btn btn-dark self-start disabled:opacity-50"
    >
      {laeuft ? "Wird abgemeldet…" : "Abmelden"}
    </button>
  );
}

import { NextResponse } from "next/server";
import { fuehreKampagnenRundeAus } from "@/lib/kampagnen-versand";

// Täglicher Versand der CRM-Kampagnen (vercel.json, werktags am Morgen).
// Ohne CRON_SECRET GESCHLOSSEN: verschickt Mails an Firmen und darf nie von
// aussen auslösbar sein.
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "CRON_SECRET fehlt" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const ergebnis = await fuehreKampagnenRundeAus();
  console.log("kampagnen: Lauf", JSON.stringify(ergebnis));
  return NextResponse.json({ ok: true, ergebnis });
}

"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, ADMIN_GUELTIG_SEKUNDEN, erzeugeAdminWert, passwortStimmt } from "@/lib/admin";

// Einfache Bremse gegen Durchprobieren: pro Server-Instanz und IP höchstens
// 10 Fehlversuche in 15 Minuten.
const fehlversuche = new Map<string, { anzahl: number; seit: number }>();
const FENSTER_MS = 15 * 60 * 1000;

export async function anmelden(formData: FormData) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unbekannt";
  const jetzt = Date.now();
  const f = fehlversuche.get(ip);
  if (f && jetzt - f.seit < FENSTER_MS && f.anzahl >= 10) redirect("/admin/login?fehler=gesperrt");

  const passwort = String(formData.get("passwort") ?? "");
  const wert = erzeugeAdminWert();
  if (!wert || !passwortStimmt(passwort)) {
    const neu = f && jetzt - f.seit < FENSTER_MS ? { anzahl: f.anzahl + 1, seit: f.seit } : { anzahl: 1, seit: jetzt };
    fehlversuche.set(ip, neu);
    redirect(wert ? "/admin/login?fehler=1" : "/admin/login?fehler=konfig");
  }
  fehlversuche.delete(ip);

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, wert, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ADMIN_GUELTIG_SEKUNDEN,
    path: "/",
  });
  redirect("/admin/crm");
}

export async function abmelden() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

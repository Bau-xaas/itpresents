import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Admin-Zugang für den einzigen Admin (Inhaber). Anders als Bau-XaaS gibt es
// hier keine Nutzerkonten: Passwort (ADMIN_PASSWORT) → signiertes Cookie mit
// Ablauf. Signiert mit ADMIN_SESSION_SECRET; ein neues Geheimnis oder
// Passwort macht alle alten Sitzungen ungültig.

export const ADMIN_COOKIE = "itp_admin";
export const ADMIN_GUELTIG_SEKUNDEN = 60 * 60 * 24 * 14;

function geheimnis(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET;
  const p = process.env.ADMIN_PASSWORT;
  if (!s || s.length < 32 || !p) return null;
  return `${s}.${p}`;
}

function signatur(g: string, ablauf: number) {
  return createHmac("sha256", g).update(`admin.${ablauf}`).digest("base64url");
}

export function erzeugeAdminWert(jetztMs = Date.now()): string | null {
  const g = geheimnis();
  if (!g) return null;
  const ablauf = Math.floor(jetztMs / 1000) + ADMIN_GUELTIG_SEKUNDEN;
  return `${ablauf}.${signatur(g, ablauf)}`;
}

export function pruefeAdminWert(wert: string | undefined, jetztMs = Date.now()): boolean {
  const g = geheimnis();
  if (!wert || !g) return false;
  const [ablaufText, sig] = wert.split(".");
  const ablauf = Number(ablaufText);
  if (!Number.isInteger(ablauf) || !sig || ablauf < Math.floor(jetztMs / 1000)) return false;
  const erwartet = Buffer.from(signatur(g, ablauf));
  const erhalten = Buffer.from(sig);
  return erwartet.length === erhalten.length && timingSafeEqual(erwartet, erhalten);
}

export function passwortStimmt(eingabe: string): boolean {
  const p = process.env.ADMIN_PASSWORT;
  if (!p) return false;
  const a = Buffer.from(createHmac("sha256", "vergleich").update(eingabe).digest());
  const b = Buffer.from(createHmac("sha256", "vergleich").update(p).digest());
  return timingSafeEqual(a, b);
}

export function adminKonfiguriert(): boolean {
  return geheimnis() !== null;
}

export async function istAdmin(): Promise<boolean> {
  const jar = await cookies();
  return pruefeAdminWert(jar.get(ADMIN_COOKIE)?.value);
}

export async function requireAdmin() {
  if (!(await istAdmin())) redirect("/admin/login");
}

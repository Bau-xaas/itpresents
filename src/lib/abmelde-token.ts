import { createHmac, timingSafeEqual } from "crypto";
import { SITE } from "@/lib/site";

// Abmeldelink für Kampagnen-Mails (übernommen aus Bau-XaaS): E-Mail-Adresse
// plus HMAC, damit niemand fremde Adressen abmelden kann. Kein Ablaufdatum.
// Eigener, zufälliger Schlüssel ABMELDE_SECRET (mind. 32 Zeichen) -- nie
// wechseln, sonst gelten versendete Links nicht mehr.

function geheimnis(): string | null {
  const s = process.env.ABMELDE_SECRET?.trim();
  return s && s.length >= 32 ? s : null;
}

function signatur(email: string, key: string): string {
  return createHmac("sha256", key).update(`abmelden:${email}`).digest("base64url").slice(0, 32);
}

export function abmeldeToken(email: string): string | null {
  const key = geheimnis();
  if (!key) return null;
  const e = email.trim().toLowerCase();
  return `${Buffer.from(e).toString("base64url")}.${signatur(e, key)}`;
}

export function pruefeAbmeldeToken(token: string | null | undefined): string | null {
  const key = geheimnis();
  if (!key || !token) return null;
  const [teil, sig] = token.split(".");
  if (!teil || !sig) return null;
  let email: string;
  try {
    email = Buffer.from(teil, "base64url").toString("utf8");
  } catch {
    return null;
  }
  const soll = Buffer.from(signatur(email, key));
  const ist = Buffer.from(sig);
  if (soll.length !== ist.length || !timingSafeEqual(soll, ist)) return null;
  return email.includes("@") ? email : null;
}

export function abmeldeUrl(email: string): string | null {
  const t = abmeldeToken(email);
  return t ? `${SITE.url}/abmelden?t=${t}` : null;
}

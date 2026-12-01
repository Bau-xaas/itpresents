import { SITE } from "@/lib/site";

// Mailversand über Resend, direkt über die HTTP-Schnittstelle ohne SDK
// (übernommen aus Bau-XaaS). Ohne Schlüssel wird nichts verschickt.

const ABSENDER = process.env.ANFRAGE_ABSENDER?.trim() || `${SITE.name} <hallo@it-presents.ch>`;

// Antworten gehen an die Adresse des Inhabers (erste aus ANFRAGE_EMPFAENGER).
export function antwortAdresse(): string {
  return process.env.ANFRAGE_EMPFAENGER?.split(",")[0]?.trim() || "hallo@it-presents.ch";
}

export function mailVersandEingerichtet(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendeMail(params: {
  an: string;
  betreff: string;
  text: string;
  html: string;
  antwortAn?: string;
  von?: string;
  kopfzeilen?: Record<string, string>;
  // Eigener Resend-Schlüssel (Kampagnen: RESEND_KAMPAGNEN_API_KEY)
  schluessel?: string;
}): Promise<{ ok: true } | { ok: false; grund: string }> {
  const key = params.schluessel || process.env.RESEND_API_KEY;
  if (!key) return { ok: false, grund: "kein_schluessel" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(15_000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: params.von ?? ABSENDER,
        to: [params.an],
        subject: params.betreff,
        text: params.text,
        html: params.html,
        reply_to: params.antwortAn ?? antwortAdresse(),
        ...(params.kopfzeilen ? { headers: params.kopfzeilen } : {}),
      }),
    });
    if (!res.ok) {
      const roh = await res.text().catch(() => "");
      console.error("sendeMail: Resend lehnte ab", res.status, roh);
      let meldung = "";
      try {
        meldung = String((JSON.parse(roh) as { message?: unknown }).message ?? "").slice(0, 200);
      } catch {
        meldung = "";
      }
      return { ok: false, grund: meldung ? `status_${res.status}: ${meldung}` : `status_${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error("sendeMail: Versand fehlgeschlagen", err);
    return { ok: false, grund: "netzwerk" };
  }
}

// Markenfarben aus dem Logo
export const MARKE_NAVY = "#0c1650";
export const MARKE_CYAN = "#19c3da";
export const MARKE_TEAL = "#0a6e80";
export const LOGO_URL = `${SITE.url}/apple-icon`;

// Gemeinsamer Rahmen für Systemmails (z.B. Warnungen an den Inhaber).
export function mailRahmen(inhalt: string): string {
  const schrift = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f4f6fa">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fa">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="padding:20px 32px;background:${MARKE_NAVY};${schrift};color:#ffffff;font-size:18px;font-weight:700">
<img src="${LOGO_URL}" width="32" height="32" alt="" style="vertical-align:middle;border:0;border-radius:6px;margin-right:10px">${SITE.name}
</td></tr>
<tr><td style="padding:24px 32px 28px;${schrift};font-size:15px;line-height:1.55;color:#1a1a1a">
${inhalt}
</td></tr>
</table>
<p style="margin:14px 0 0;${schrift};font-size:11px;color:#6b7280">${SITE.name} · Individuelle Software für Schweizer KMU · <a href="${SITE.url}" style="color:#6b7280">${SITE.url.replace(/^https?:\/\//, "")}</a></p>
</td></tr>
</table>
</body></html>`;
}

export function mailKnopf(href: string, text: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;padding:11px 22px;background:${MARKE_NAVY};color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600">${escapeHtml(text)}</a>`;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

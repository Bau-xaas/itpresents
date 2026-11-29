export type Herkunft = {
  kanal: string;
  quelle?: string;
  kampagne?: string;
  medium?: string;
  landing?: string;
  zeit: string;
};

const KEY = "itp_herkunft";
const TAGE_90 = 90 * 24 * 60 * 60 * 1000;

function kurz(v: string | null | undefined, max = 120) {
  return v ? v.slice(0, max) : undefined;
}

function bestimmeKanal(url: URL, referrer: string): Omit<Herkunft, "zeit"> {
  const p = url.searchParams;
  const landing = kurz(url.pathname, 200);
  if (p.get("utm_source")) {
    return {
      kanal: (p.get("utm_medium") ?? "kampagne").toLowerCase().slice(0, 40),
      quelle: kurz(p.get("utm_source")),
      kampagne: kurz(p.get("utm_campaign")),
      medium: kurz(p.get("utm_medium")),
      landing,
    };
  }
  if (p.get("gclid")) return { kanal: "google-ads", quelle: "google", landing };
  if (p.get("fbclid")) return { kanal: "social", quelle: "facebook", landing };
  if (p.get("li_fat_id")) return { kanal: "social", quelle: "linkedin", landing };
  if (referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, "");
      if (host === url.hostname.replace(/^www\./, "")) return { kanal: "direkt", landing };
      if (/google|bing|duckduckgo|ecosia|yahoo/.test(host)) return { kanal: "suche", quelle: host, landing };
      if (/chatgpt|openai|perplexity|claude|gemini|copilot/.test(host)) return { kanal: "ki-suche", quelle: host, landing };
      if (/linkedin|facebook|instagram|x\.com|t\.co|youtube|tiktok/.test(host)) return { kanal: "social", quelle: host, landing };
      return { kanal: "verweis", quelle: host, landing };
    } catch {
      /* ignorieren */
    }
  }
  return { kanal: "direkt", landing };
}

export function merkeHerkunft() {
  try {
    const vorhanden = leseHerkunft();
    if (vorhanden && Date.now() - new Date(vorhanden.zeit).getTime() < TAGE_90) return;
    const h: Herkunft = { ...bestimmeKanal(new URL(window.location.href), document.referrer), zeit: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify(h));
  } catch {
    /* Speicher gesperrt: egal */
  }
}

export function leseHerkunft(): Herkunft | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const h = JSON.parse(raw);
    if (h && typeof h.kanal === "string" && typeof h.zeit === "string") return h as Herkunft;
  } catch {
    /* ignorieren */
  }
  return null;
}

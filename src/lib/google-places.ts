import { placeZuLead, type GooglePlace, type LeadKandidat } from "@/lib/crm";

// Google Places API (New), Text Search -- gleiche Abfrage wie im
// Tipbetween-CRM (web/app/api/crm/places-search/route.ts). Telefon, Website
// und Bewertung in der Feldmaske machen daraus die Stufe "Text Search
// Enterprise" (rund 1'000 Abfragen pro Monat gratis, danach kostenpflichtig);
// jede Abfrage wird deshalb in crm_places_abrufe mitgezaehlt.
//
// Schluessel: GOOGLE_PLACES_API_KEY in Vercel (Production). Den Schluessel
// in der Google Cloud auf die "Places API (New)" beschraenken.
const URL = "https://places.googleapis.com/v1/places:searchText";
const FELDMASKE = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.addressComponents",
  "places.primaryTypeDisplayName",
  "places.nationalPhoneNumber",
  "places.websiteUri",
  "places.rating",
  "places.userRatingCount",
  "places.location",
  "places.businessStatus",
  "nextPageToken",
].join(",");

export type PlacesErgebnis =
  | { ok: true; leads: LeadKandidat[]; naechsteSeite: string | null }
  | { ok: false; fehler: string };

export function placesSchluesselVorhanden(): boolean {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY);
}

export async function suchePlaces(params: {
  suchbegriff: string;
  includedType?: string | null;
  seite?: string | null;
}): Promise<PlacesErgebnis> {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) return { ok: false, fehler: "GOOGLE_PLACES_API_KEY ist in Vercel noch nicht gesetzt." };

  const body: Record<string, unknown> = {
    textQuery: params.suchbegriff,
    languageCode: "de",
    regionCode: "CH",
    pageSize: 20,
  };
  if (params.includedType) body.includedType = params.includedType;
  if (params.seite) body.pageToken = params.seite;

  let res: Response;
  try {
    res = await fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": FELDMASKE },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch (err) {
    return { ok: false, fehler: `Google nicht erreichbar: ${(err as Error).message}` };
  }
  if (!res.ok) {
    const detail = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    return { ok: false, fehler: `Google antwortete ${res.status}: ${detail?.error?.message ?? "unbekannter Fehler"}` };
  }
  const json = (await res.json()) as { places?: GooglePlace[]; nextPageToken?: string };
  return {
    ok: true,
    leads: (json.places ?? []).map(placeZuLead),
    naechsteSeite: json.nextPageToken ?? null,
  };
}

// Reine CRM-Logik ohne Datenbank und ohne Netzwerk. Übernommen aus Bau-XaaS
// (src/lib/crm.ts), angepasst an IT-PRESENTS: Segmente = alle Branchen der
// Webseite, Pipeline rund um Mockup → Analyse → Projekt → Partnerschaft.
//
// E-Mail-Werbung an Firmen ohne Einwilligung ist in der Schweiz heikel
// (Art. 3 Abs. 1 lit. o UWG) -- Kampagnen ohne Einwilligung nur bewusst.
import { BRANCHEN } from "@/lib/branchen";

export const CRM_STATUS = [
  { key: "neu", label: "Neu", farbe: "bg-secondary text-muted-foreground" },
  { key: "kontaktiert", label: "Kontaktiert", farbe: "bg-blue-50 text-blue-700" },
  { key: "nachfassen", label: "Nachfassen", farbe: "bg-indigo-50 text-indigo-700" },
  { key: "mockup_angefragt", label: "Mockup angefragt", farbe: "bg-cyan-50 text-cyan-800" },
  { key: "mockup_geliefert", label: "Mockup geliefert", farbe: "bg-purple-50 text-purple-700" },
  { key: "analyse", label: "Analyse", farbe: "bg-orange-50 text-orange-700" },
  { key: "projekt", label: "Projekt", farbe: "bg-emerald-50 text-emerald-700" },
  { key: "partner", label: "Partner (Betrieb)", farbe: "bg-emerald-100 text-emerald-800" },
  { key: "kein_interesse", label: "Kein Interesse", farbe: "bg-red-50 text-red-600" },
] as const;

export type CrmStatus = (typeof CRM_STATUS)[number]["key"];

export function istCrmStatus(s: string): s is CrmStatus {
  return CRM_STATUS.some((x) => x.key === s);
}

export function crmStatusInfo(s: string) {
  return CRM_STATUS.find((x) => x.key === s) ?? CRM_STATUS[0];
}

// "In Bearbeitung": im Gespräch, aber noch kein Projekt.
export const AKTIVE_STATUS: CrmStatus[] = ["kontaktiert", "nachfassen", "mockup_angefragt", "mockup_geliefert", "analyse"];
export const GEWONNENE_STATUS: CrmStatus[] = ["projekt", "partner"];

// Google-Suchbegriff je Branche (Text Search, mit dem Ort kombiniert:
// "Elektriker Olten"). includedType nur, wo Google einen sicheren Typ kennt.
const GOOGLE_SUCHE: Record<string, { suchbegriff: string; includedType: string | null }> = {
  "bau-planung": { suchbegriff: "Bauunternehmung", includedType: null },
  "immobilien-verwaltung": { suchbegriff: "Immobilienverwaltung", includedType: "real_estate_agency" },
  handwerk: { suchbegriff: "Handwerker", includedType: null },
  "industrie-produktion": { suchbegriff: "Produktion KMU", includedType: null },
  "energie-gebaeudetechnik": { suchbegriff: "Solaranlagen Installateur", includedType: null },
  "garagen-mobilitaet": { suchbegriff: "Autogarage", includedType: "car_repair" },
  "handel-ecommerce": { suchbegriff: "Fachgeschäft", includedType: "store" },
  "gastronomie-hotellerie": { suchbegriff: "Restaurant", includedType: "restaurant" },
  landwirtschaft: { suchbegriff: "Hofladen", includedType: null },
  "gesundheit-praxen": { suchbegriff: "Arztpraxis", includedType: "doctor" },
  "pflege-spitex": { suchbegriff: "Private Spitex", includedType: null },
  "fitness-wellness-beauty": { suchbegriff: "Coiffeur", includedType: "hair_care" },
  "treuhand-finanzen": { suchbegriff: "Treuhandbüro", includedType: "accounting" },
  "recht-notariat": { suchbegriff: "Anwaltskanzlei", includedType: "lawyer" },
  "versicherung-vorsorge": { suchbegriff: "Versicherungsbroker", includedType: "insurance_agency" },
  "personal-temporaer": { suchbegriff: "Personalvermittlung", includedType: null },
  "transport-logistik": { suchbegriff: "Transportunternehmen", includedType: null },
  "reinigung-facility": { suchbegriff: "Reinigungsfirma", includedType: null },
  "agenturen-it-medien": { suchbegriff: "Webagentur", includedType: null },
  "bildung-schulen": { suchbegriff: "Privatschule Weiterbildung", includedType: null },
  "vereine-verbaende": { suchbegriff: "Verband", includedType: null },
  "gemeinden-verwaltung": { suchbegriff: "Gemeindeverwaltung", includedType: "city_hall" },
  "events-kultur-tourismus": { suchbegriff: "Eventagentur", includedType: null },
};

export const CRM_SEGMENTE = [
  ...BRANCHEN.map((b) => ({
    key: b.slug,
    label: b.name,
    suchbegriff: GOOGLE_SUCHE[b.slug]?.suchbegriff ?? b.name,
    includedType: GOOGLE_SUCHE[b.slug]?.includedType ?? null,
  })),
  { key: "sonstiges", label: "Freie Suche / Sonstige", suchbegriff: "", includedType: null },
];

export type CrmSegment = string;

export const CRM_FUNKTIONEN = [
  { key: "inhaber", label: "Inhaber/in / GF" },
  { key: "geschaeftsleitung", label: "Geschäftsleitung" },
  { key: "it", label: "IT-Verantwortliche/r" },
  { key: "projektleiter", label: "Projektleiter/in" },
  { key: "verkauf", label: "Verkauf / Marketing" },
  { key: "finanzen", label: "Finanzen / Administration" },
  { key: "sekretariat", label: "Sekretariat / Empfang" },
  { key: "sonstige", label: "Sonstige" },
] as const;

export const CRM_ANREDEN = ["Herr", "Frau"] as const;

export const CH_KANTONE = [
  "AG", "AI", "AR", "BE", "BL", "BS", "FR", "GE", "GL", "GR", "JU", "LU", "NE",
  "NW", "OW", "SG", "SH", "SO", "SZ", "TG", "TI", "UR", "VD", "VS", "ZG", "ZH",
] as const;

export const MANUELL_PRAEFIX = "manuell_";
export const ANFRAGE_PRAEFIX = "anfrage_";

export function istManuellerLead(googlePlaceId: string): boolean {
  return googlePlaceId.startsWith(MANUELL_PRAEFIX) || googlePlaceId.startsWith(ANFRAGE_PRAEFIX);
}

export function crmFunktionInfo(s: string) {
  return CRM_FUNKTIONEN.find((x) => x.key === s) ?? CRM_FUNKTIONEN[CRM_FUNKTIONEN.length - 1];
}

export function crmSegmentInfo(s: string) {
  return CRM_SEGMENTE.find((x) => x.key === s) ?? CRM_SEGMENTE[CRM_SEGMENTE.length - 1];
}

export const QUELLE_LABEL: Record<string, string> = {
  google: "Google-Import",
  hand: "Von Hand",
  anfrage: "Webseiten-Anfrage",
};

export type GooglePlace = {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  primaryTypeDisplayName?: { text: string };
  addressComponents?: { longText: string; shortText?: string; types?: string[] }[];
  nationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  location?: { latitude: number; longitude: number };
  businessStatus?: string;
};

export type LeadKandidat = {
  googlePlaceId: string;
  name: string;
  googleKategorie: string | null;
  adresse: string | null;
  plz: string | null;
  ort: string | null;
  kanton: string | null;
  telefon: string | null;
  website: string | null;
  googleBewertung: number | null;
  googleBewertungen: number | null;
  lat: number | null;
  lng: number | null;
  geschlossen: boolean;
};

function komponente(p: GooglePlace, typ: string, kurz = false): string | null {
  const c = p.addressComponents?.find((x) => x.types?.includes(typ));
  if (!c) return null;
  return (kurz ? c.shortText : c.longText) ?? c.longText ?? null;
}

export function placeZuLead(p: GooglePlace): LeadKandidat {
  const kanton = komponente(p, "administrative_area_level_1", true);
  return {
    googlePlaceId: p.id,
    name: p.displayName?.text?.trim() || "Ohne Namen",
    googleKategorie: p.primaryTypeDisplayName?.text ?? null,
    adresse: p.formattedAddress ?? null,
    plz: komponente(p, "postal_code"),
    ort: komponente(p, "locality") ?? komponente(p, "postal_town"),
    kanton: kanton && /^[A-Z]{2}$/.test(kanton) ? kanton : null,
    telefon: p.nationalPhoneNumber ?? null,
    website: p.websiteUri ?? null,
    googleBewertung: p.rating ?? null,
    googleBewertungen: p.userRatingCount ?? null,
    lat: p.location?.latitude ?? null,
    lng: p.location?.longitude ?? null,
    geschlossen: p.businessStatus === "CLOSED_PERMANENTLY",
  };
}

export function baueSuchbegriff(segment: string, ort: string, freitext: string): string {
  const basis = freitext.trim() || crmSegmentInfo(segment).suchbegriff;
  return [basis, ort.trim()].filter(Boolean).join(" ");
}

export const PLACES_GRATIS_PRO_MONAT = 1000;

export function conversionProzent(gesamt: number, gewonnen: number): string {
  if (gesamt === 0) return "0.0";
  return ((gewonnen / gesamt) * 100).toFixed(1);
}

export function websiteKurz(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

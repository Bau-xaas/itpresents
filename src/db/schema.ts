import { pgTable, uuid, text, integer, numeric, boolean, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";

// CRM nach dem Vorbild Bau-XaaS (bauxaas-platform/src/db/schema.ts), angepasst
// an IT-PRESENTS: segment = Branche (Slug aus lib/branchen.ts), dazu die
// Herkunft und die Anfragen aus dem Konfigurator der Webseite.
//
// googlePlaceId bleibt der eindeutige Schluessel. Firmen ohne Google-Import
// bekommen einen Vorsatz: "manuell_<uuid>" (von Hand) oder "anfrage_<uuid>"
// (aus dem Konfigurator). Siehe lib/crm.ts.
export const crmLeads = pgTable(
  "crm_leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    googlePlaceId: text("google_place_id").notNull(),
    name: text("name").notNull(),
    // Branche: Slug aus BRANCHEN oder "sonstiges"
    segment: text("segment").notNull().default("sonstiges"),
    googleKategorie: text("google_kategorie"),
    adresse: text("adresse"),
    plz: text("plz"),
    ort: text("ort"),
    kanton: text("kanton"),
    telefon: text("telefon"),
    website: text("website"),
    googleBewertung: numeric("google_bewertung"),
    googleBewertungen: integer("google_bewertungen"),
    lat: numeric("lat"),
    lng: numeric("lng"),
    groesse: text("groesse"),
    notiz: text("notiz"),
    // Siehe CRM_STATUS in lib/crm.ts
    status: text("status").notNull().default("neu"),
    letzterKontaktAm: timestamp("letzter_kontakt_am", { withTimezone: true }),
    emailsGesuchtAm: timestamp("emails_gesucht_am", { withTimezone: true }),
    emailsSuche: text("emails_suche"),
    suchbegriff: text("suchbegriff"),
    // Woher die Firma kam: "google" | "hand" | "anfrage"
    quelle: text("quelle").notNull().default("google"),
    herkunftKanal: text("herkunft_kanal"),
    herkunftQuelle: text("herkunft_quelle"),
    herkunftKampagne: text("herkunft_kampagne"),
    importiertAm: timestamp("importiert_am", { withTimezone: true }).notNull().defaultNow(),
    aktualisiertAm: timestamp("aktualisiert_am", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("crm_leads_google_place_id_idx").on(table.googlePlaceId),
    index("crm_leads_status_idx").on(table.status),
    index("crm_leads_segment_idx").on(table.segment),
  ],
);

export const crmKontakte = pgTable(
  "crm_kontakte",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id").notNull().references(() => crmLeads.id, { onDelete: "cascade" }),
    anrede: text("anrede"),
    vorname: text("vorname"),
    nachname: text("nachname"),
    funktion: text("funktion").notNull().default("sonstige"),
    email: text("email"),
    telefon: text("telefon"),
    mobile: text("mobile"),
    // Werbe-Mails an Firmen nur mit Einwilligung (Art. 3 Abs. 1 lit. o UWG)
    werbeEinwilligung: boolean("werbe_einwilligung").notNull().default(false),
    // "hand" | "webseite" (von der Firmen-Webseite gelesen) | "anfrage" (Konfigurator)
    quelle: text("quelle").notNull().default("hand"),
    notiz: text("notiz"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    aktualisiertAm: timestamp("aktualisiert_am", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("crm_kontakte_lead_idx").on(table.leadId)],
);

// Anfragen aus dem Konfigurator (/loesung-finden).
export const crmAnfragen = pgTable(
  "crm_anfragen",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id").notNull().references(() => crmLeads.id, { onDelete: "cascade" }),
    kontaktId: uuid("kontakt_id").references(() => crmKontakte.id, { onDelete: "set null" }),
    branche: text("branche"),
    loesungen: text("loesungen").array().notNull().default([]),
    beschreibung: text("beschreibung"),
    zeitrahmen: text("zeitrahmen"),
    groesse: text("groesse"),
    herkunftKanal: text("herkunft_kanal"),
    herkunftQuelle: text("herkunft_quelle"),
    herkunftKampagne: text("herkunft_kampagne"),
    landing: text("landing"),
    // "offen" | "bearbeitet"
    status: text("status").notNull().default("offen"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("crm_anfragen_lead_idx").on(table.leadId), index("crm_anfragen_created_idx").on(table.createdAt)],
);

export const crmPlacesAbrufe = pgTable(
  "crm_places_abrufe",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    suchbegriff: text("suchbegriff").notNull(),
    treffer: integer("treffer"),
    erfolgreich: boolean("erfolgreich").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("crm_places_abrufe_created_at_idx").on(table.createdAt)],
);

export const crmKampagnen = pgTable("crm_kampagnen", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  segment: text("segment"),
  kanton: text("kanton"),
  auchOhneEinwilligung: boolean("auch_ohne_einwilligung").notNull().default(false),
  betreff: text("betreff").notNull(),
  text: text("text").notNull(),
  erinnerungBetreff: text("erinnerung_betreff"),
  erinnerungText: text("erinnerung_text"),
  erinnerungNachTagen: integer("erinnerung_nach_tagen").notNull().default(7),
  banner: text("banner"),
  erinnerungBanner: text("erinnerung_banner"),
  neuigkeitenInErstmail: boolean("neuigkeiten_in_erstmail").notNull().default(false),
  warnungBaldAm: timestamp("warnung_bald_am", { withTimezone: true }),
  warnungLeerAm: timestamp("warnung_leer_am", { withTimezone: true }),
  tageslimit: integer("tageslimit").notNull().default(20),
  // "entwurf" | "aktiv" | "pausiert" | "beendet"
  status: text("status").notNull().default("entwurf"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  aktualisiertAm: timestamp("aktualisiert_am", { withTimezone: true }).notNull().defaultNow(),
});

export const crmVersand = pgTable(
  "crm_versand",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kampagneId: uuid("kampagne_id").notNull().references(() => crmKampagnen.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id").notNull().references(() => crmLeads.id, { onDelete: "cascade" }),
    kontaktId: uuid("kontakt_id").references(() => crmKontakte.id, { onDelete: "set null" }),
    email: text("email").notNull(),
    schritt: integer("schritt").notNull(),
    status: text("status").notNull(),
    fehler: text("fehler"),
    gesendetAm: timestamp("gesendet_am", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("crm_versand_kampagne_lead_schritt_idx").on(table.kampagneId, table.leadId, table.schritt),
    index("crm_versand_gesendet_am_idx").on(table.gesendetAm),
  ],
);

export const crmSperrliste = pgTable("crm_sperrliste", {
  email: text("email").primaryKey(),
  grund: text("grund").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const crmNeuigkeiten = pgTable("crm_neuigkeiten", {
  id: uuid("id").primaryKey().defaultRandom(),
  titel: text("titel").notNull(),
  text: text("text").notNull(),
  link: text("link"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

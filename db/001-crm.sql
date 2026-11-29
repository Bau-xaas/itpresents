-- IT-PRESENTS CRM – Tabellen (einmal im Supabase SQL Editor ausführen)
-- Aufbau wie Bau-XaaS (crm_leads, crm_kontakte, crm_places_abrufe, Kampagnen),
-- ergänzt um Branche, Herkunft und Anfragen aus dem Konfigurator.
-- Spiegel von src/db/schema.ts.

create table if not exists crm_leads (
  id uuid primary key default gen_random_uuid(),
  google_place_id text not null,
  name text not null,
  segment text not null default 'sonstiges',
  google_kategorie text,
  adresse text,
  plz text,
  ort text,
  kanton text,
  telefon text,
  website text,
  google_bewertung numeric,
  google_bewertungen integer,
  lat numeric,
  lng numeric,
  groesse text,
  notiz text,
  status text not null default 'neu',
  letzter_kontakt_am timestamptz,
  emails_gesucht_am timestamptz,
  emails_suche text,
  suchbegriff text,
  quelle text not null default 'google',
  herkunft_kanal text,
  herkunft_quelle text,
  herkunft_kampagne text,
  importiert_am timestamptz not null default now(),
  aktualisiert_am timestamptz not null default now()
);
create unique index if not exists crm_leads_google_place_id_idx on crm_leads (google_place_id);
create index if not exists crm_leads_status_idx on crm_leads (status);
create index if not exists crm_leads_segment_idx on crm_leads (segment);

create table if not exists crm_kontakte (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references crm_leads(id) on delete cascade,
  anrede text,
  vorname text,
  nachname text,
  funktion text not null default 'sonstige',
  email text,
  telefon text,
  mobile text,
  werbe_einwilligung boolean not null default false,
  quelle text not null default 'hand',
  notiz text,
  created_at timestamptz not null default now(),
  aktualisiert_am timestamptz not null default now()
);
create index if not exists crm_kontakte_lead_idx on crm_kontakte (lead_id);

create table if not exists crm_anfragen (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references crm_leads(id) on delete cascade,
  kontakt_id uuid references crm_kontakte(id) on delete set null,
  branche text,
  loesungen text[] not null default '{}',
  beschreibung text,
  zeitrahmen text,
  groesse text,
  herkunft_kanal text,
  herkunft_quelle text,
  herkunft_kampagne text,
  landing text,
  status text not null default 'offen',
  created_at timestamptz not null default now()
);
create index if not exists crm_anfragen_lead_idx on crm_anfragen (lead_id);
create index if not exists crm_anfragen_created_idx on crm_anfragen (created_at);

create table if not exists crm_places_abrufe (
  id uuid primary key default gen_random_uuid(),
  suchbegriff text not null,
  treffer integer,
  erfolgreich boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists crm_places_abrufe_created_at_idx on crm_places_abrufe (created_at);

create table if not exists crm_kampagnen (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  segment text,
  kanton text,
  auch_ohne_einwilligung boolean not null default false,
  betreff text not null,
  text text not null,
  erinnerung_betreff text,
  erinnerung_text text,
  erinnerung_nach_tagen integer not null default 7,
  banner text,
  erinnerung_banner text,
  neuigkeiten_in_erstmail boolean not null default false,
  warnung_bald_am timestamptz,
  warnung_leer_am timestamptz,
  tageslimit integer not null default 20,
  status text not null default 'entwurf',
  created_at timestamptz not null default now(),
  aktualisiert_am timestamptz not null default now()
);

create table if not exists crm_versand (
  id uuid primary key default gen_random_uuid(),
  kampagne_id uuid not null references crm_kampagnen(id) on delete cascade,
  lead_id uuid not null references crm_leads(id) on delete cascade,
  kontakt_id uuid references crm_kontakte(id) on delete set null,
  email text not null,
  schritt integer not null,
  status text not null,
  fehler text,
  gesendet_am timestamptz not null default now()
);
create unique index if not exists crm_versand_kampagne_lead_schritt_idx on crm_versand (kampagne_id, lead_id, schritt);
create index if not exists crm_versand_gesendet_am_idx on crm_versand (gesendet_am);

create table if not exists crm_sperrliste (
  email text primary key,
  grund text not null,
  created_at timestamptz not null default now()
);

create table if not exists crm_neuigkeiten (
  id uuid primary key default gen_random_uuid(),
  titel text not null,
  text text not null,
  link text,
  created_at timestamptz not null default now()
);

-- Zugriff nur serverseitig über DATABASE_URL, nie über den öffentlichen Supabase-Key
alter table crm_leads enable row level security;
alter table crm_kontakte enable row level security;
alter table crm_anfragen enable row level security;
alter table crm_places_abrufe enable row level security;
alter table crm_kampagnen enable row level security;
alter table crm_versand enable row level security;
alter table crm_sperrliste enable row level security;
alter table crm_neuigkeiten enable row level security;

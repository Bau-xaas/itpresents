# IT-PRESENTS – Webseite + CRM

Next.js 16 · Tailwind 4 · Drizzle/Postgres (Supabase) · Vercel. Individuelle Software und Apps für Schweizer KMU, alle Branchen.

## Start
```
npm install
cp .env.example .env.local   # Werte eintragen
npm run dev                  # http://localhost:3000
```

## Inhalte pflegen
- Branchen: `src/lib/branchen.ts` (jede Branche = SEO-Seite `/branchen/<slug>` und CRM-Segment)
- Google-Suchbegriff je Branche für den CRM-Import: `GOOGLE_SUCHE` in `src/lib/crm.ts`
- Lösungen: `src/lib/loesungen.ts` · Apps: `src/app/(site)/apps/page.tsx`
- Ratgeber (Blog): eine Markdown-Datei pro Artikel in `content/ratgeber/` – Anleitung in `content/ratgeber/README.md`. Erscheint automatisch unter `/ratgeber`, auf der Startseite, in Sitemap und llms.txt.
- Firmendaten, Kontakt, Social: `src/lib/site.ts` (Platzhalter in `[...]` ersetzen – `SITE.ort` steht auch im Fuss der Kampagnen-Mails)

## Marke & Design (Rebranding Dezember 2026)
- Marke **it-presents** (wie die Domain it-presents.ch): Bildmarke «Signal» (Knoten + drei Wellen) in `src/components/Logo.tsx`; als Datei in `src/app/icon.svg` und `public/logo.svg`. Dieselbe Marke als SVG-Text in `src/lib/marke.ts` für das Apple-Icon (`src/app/apple-icon.tsx`, auch Logo in den E-Mails) und das Social-Vorschaubild (`src/app/opengraph-image.tsx`).
- Farben und Schriften: `src/app/globals.css` (Midnight `#0A0F1F`, Mint `#34E5C4`, Violett `#8B7CFF`). Die Token-Namen `navy`/`cyan`/`teal` sind geblieben, damit alle Seiten automatisch mitziehen. Schriften (Bricolage Grotesque, Geist, Instrument Serif) in `src/app/layout.tsx`.
- Animationen: `src/components/motion.tsx` (motion + lenis: Einblenden, Wort-Titel, Zähler, Kippen, Scroll-Linie, Maus-Lichtkegel über die Klasse `.spotlight`). «Weniger Bewegung» im System wird respektiert.
- Hero-Grafik: `src/components/HeroHub.tsx` · Produkt-Mockups statt Stockfotos: `src/components/Mockups.tsx` (Beispieldaten).

## CRM (`/admin`) – nach dem Vorbild Bau-XaaS
1. `db/001-crm.sql` einmal im Supabase SQL Editor ausführen.
2. In Vercel setzen: `DATABASE_URL`, `ADMIN_PASSWORT`, `ADMIN_SESSION_SECRET` (≥ 32 Zeichen), optional `GOOGLE_PLACES_API_KEY`, `RESEND_API_KEY`, `ANFRAGE_EMPFAENGER`, für Kampagnen `RESEND_KAMPAGNEN_API_KEY`, `KAMPAGNEN_ABSENDER`, `ABMELDE_SECRET`, `CRON_SECRET`.
3. Bereiche: Übersicht · Anfragen (Konfigurator) · Leads (Firmen, Personen, Notizen, E-Mails von Webseiten holen) · Import (Google Places je Branche + Ort) · Kampagnen (Erstmail + Erinnerung, Tageslimit, Sperrliste, Abmeldelink, Cron werktags 07:30 UTC via `vercel.json`).

Pipeline: neu → kontaktiert → nachfassen → Mockup angefragt → Mockup geliefert → Analyse → Projekt → Partner (Betrieb) / kein Interesse.
Jede Anfrage von `/loesung-finden` legt Firma + Person + Anfrage an (gleiche E-Mail oder gleicher Firmenname → bestehende Firma), mit Herkunft (utm, LinkedIn, Suche, KI-Suche).

## Vercel (Testseite)
- Live: https://itpresents.vercel.app – Projekt `itpresents` im Team BAUXAAS, mit GitHub `main` verbunden (jeder Push = neues Deployment).
- Gesetzt: `NEXT_PUBLIC_SITE_URL`, `ADMIN_PASSWORT`, `ADMIN_SESSION_SECRET`, `ABMELDE_SECRET`, `CRON_SECRET`, `TESTSEITE=1` (sperrt Suchmaschinen aus).
- Noch offen: `DATABASE_URL` (ohne Datenbank funktionieren Anfragen und CRM online nicht).
- Für die echte Seite: eigenes Team (Pro), Projekt transferieren, Domain it-presents.ch verbinden, `TESTSEITE` entfernen und `NEXT_PUBLIC_SITE_URL=https://it-presents.ch` setzen.
- CLI: `vercel env ls --scope bauxaas`, `vercel deploy --prod --scope bauxaas`.

## SEO
Sitemap, robots.txt, llms.txt, Canonicals, Open Graph, JSON-LD (ProfessionalService, Service, FAQPage, BreadcrumbList, Person).

## Lokal mit Datenbank (ohne Docker)
```
npm run db     # Terminal 1: lokale Postgres (PGlite), Daten in .lokal-db/, Tabellen beim ersten Start
npm run dev    # Terminal 2: http://localhost:3000 · CRM: http://localhost:3000/admin
```
`.env.local` enthält DATABASE_URL (127.0.0.1:5544), DB_POOL_MAX=1 und das lokale Admin-Passwort.

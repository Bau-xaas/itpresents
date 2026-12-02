# Ratgeber-Artikel schreiben

Jeder Artikel ist eine Markdown-Datei in diesem Ordner. Der Dateiname wird zur Adresse:
`was-kostet-eine-eigene-app.md` → `/ratgeber/was-kostet-eine-eigene-app`

## Kopf (Pflicht oben in jeder Datei)

```
---
titel: "Titel des Artikels"
beschreibung: "1–2 Sätze für Google und die Übersicht (max. ca. 160 Zeichen)"
datum: 2026-12-02
kategorie: Apps            # z. B. Entscheidung, Vorgehen, Apps, KI, Branchen
loesungen: [mobile-app, kundenportal]      # optional, Slugs aus src/lib/loesungen.ts
branchen: [handwerk, bau-planung]          # optional, Slugs aus src/lib/branchen.ts
aktualisiert: 2027-01-15   # optional
entwurf: true              # optional: nur lokal sichtbar, nicht online
---
```

## Text

- `## Zwischentitel` erscheinen automatisch im Inhaltsverzeichnis.
- `**fett**`, Listen mit `-` oder `1.`, Zitate mit `>`, Tabellen mit `|`.
- Interne Links: `[Mockup anfragen](/loesung-finden)`, `[Kundenportal](/loesungen/kundenportal)`.
- Schweizer Schreibweise (ss statt ß).

Neuer Artikel = Datei anlegen, committen, pushen → Vercel veröffentlicht ihn automatisch
(inkl. Sitemap und llms.txt).

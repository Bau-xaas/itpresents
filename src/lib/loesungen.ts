export type Loesung = {
  slug: string;
  name: string;
  icon: string;
  kurz: string;
  nutzen: string[];
  bausteine: string[];
};

export const LOESUNGEN: Loesung[] = [
  {
    slug: "kundenportal",
    name: "Kundenportal",
    icon: "LayoutDashboard",
    kurz: "Ihre Kunden sehen Aufträge, Dokumente und Rechnungen online – rund um die Uhr.",
    nutzen: ["Weniger Telefon und E-Mail-Pingpong", "Professioneller Auftritt gegenüber Kunden", "Dokumente an einem Ort statt im Postfach"],
    bausteine: ["Login mit E-Mail oder SSO", "Auftrags- und Dokumentenübersicht", "Nachrichten und Freigaben", "Anbindung an Ihre Buchhaltung"],
  },
  {
    slug: "offerten-auftraege",
    name: "Offerten & Auftragsabwicklung",
    icon: "FileText",
    kurz: "Von der Anfrage über die Offerte bis zur Rechnung – in einem durchgängigen Ablauf.",
    nutzen: ["Offerten in Minuten statt Stunden", "Keine doppelte Erfassung", "Jederzeit Überblick über offene Aufträge"],
    bausteine: ["Vorlagen und Preislisten", "PDF-Offerte mit Ihrem Design", "Status und Erinnerungen", "Übergabe an Buchhaltung (z. B. Bexio, Abacus)"],
  },
  {
    slug: "crm-vertrieb",
    name: "CRM & Vertrieb",
    icon: "Users",
    kurz: "Kontakte, Leads und Kampagnen in einem CRM, das zu Ihrem Verkaufsprozess passt.",
    nutzen: ["Kein Lead geht mehr verloren", "Messbarer Vertrieb pro Kanal", "Automatische Nachfass-Erinnerungen"],
    bausteine: ["Firmen und Ansprechpersonen", "Pipeline mit eigenen Status", "E-Mail-Kampagnen mit Abmeldelink", "Herkunft je Kanal (Web, Social, Messe)"],
  },
  {
    slug: "terminbuchung",
    name: "Online-Terminbuchung",
    icon: "CalendarCheck",
    kurz: "Kunden buchen selbst – mit Erinnerung, Anzahlung und Kalender-Synchronisation.",
    nutzen: ["Weniger Ausfälle dank Erinnerungen", "Buchungen auch ausserhalb der Öffnungszeiten", "Entlastung am Empfang"],
    bausteine: ["Kalender je Mitarbeiter oder Raum", "SMS- und E-Mail-Erinnerungen", "Anzahlung mit TWINT oder Karte", "Synchronisation mit Outlook/Google"],
  },
  {
    slug: "mobile-app",
    name: "Mobile Apps (iOS & Android)",
    icon: "Smartphone",
    kurz: "Apps für iPhone und Android – entwickelt, im App Store und bei Google Play veröffentlicht und gewartet.",
    nutzen: ["Ihre Marke direkt auf dem Smartphone", "Erfassung vor Ort statt Zettelwirtschaft", "Push-Mitteilungen"],
    bausteine: ["React Native / Expo für beide Plattformen", "Offline-fähige Erfassung", "Fotos, Unterschrift, GPS", "Veröffentlichung im App Store und Play Store"],
  },
  {
    slug: "ki-automatisierung",
    name: "KI-Assistenten & Automatisierung",
    icon: "Sparkles",
    kurz: "KI-Agenten übernehmen Routinearbeit: Anfragen beantworten, Dokumente auswerten, Berichte schreiben.",
    nutzen: ["Stunden pro Woche zurückgewinnen", "Schnellere Antworten an Kunden", "Wissen aus Ihren Dokumenten nutzbar machen"],
    bausteine: ["Chat-Assistent auf Ihrer Webseite", "Auswertung von PDFs, E-Mails und Formularen", "Automatische Workflows zwischen Systemen", "Datenschutzkonforme Modelle und Hosting"],
  },
  {
    slug: "dashboards-reporting",
    name: "Dashboards & Reporting",
    icon: "BarChart3",
    kurz: "Ihre wichtigsten Kennzahlen auf einen Blick – automatisch aktuell.",
    nutzen: ["Entscheiden mit Zahlen statt Bauchgefühl", "Kein manuelles Zusammenkopieren mehr", "Früh sehen, wo es hakt"],
    bausteine: ["Kennzahlen-Definition im Workshop", "Daten aus ERP, Buchhaltung, CRM", "Monatlicher Bericht per E-Mail", "Zugriff nach Rollen"],
  },
  {
    slug: "schnittstellen-integration",
    name: "Schnittstellen & ERP-Integration",
    icon: "Plug",
    kurz: "Wir verbinden Ihre bestehenden Systeme, damit Daten nur einmal erfasst werden.",
    nutzen: ["Schluss mit Doppelerfassung", "Weniger Fehler", "Bestehende Software bleibt im Einsatz"],
    bausteine: ["REST-APIs und Webhooks", "ERP, Buchhaltung, Shop, CRM", "Datenmigration und Bereinigung", "Überwachung und Fehlermeldungen"],
  },
  {
    slug: "webshop-zahlungen",
    name: "Webshop & Zahlungen",
    icon: "ShoppingCart",
    kurz: "Online verkaufen mit TWINT, Karte, Rechnung und Abos – sauber in Ihre Prozesse eingebunden.",
    nutzen: ["Neuer Verkaufskanal", "Automatische Abrechnung", "Abos und wiederkehrende Umsätze"],
    bausteine: ["Shop oder Buchungsplattform", "Stripe, TWINT, Apple Pay, Google Pay", "Abos und Gutscheine", "Marktplatz mit Auszahlung an Partner"],
  },
  {
    slug: "webseite-seo",
    name: "Webseite & SEO",
    icon: "Globe",
    kurz: "Eine schnelle Webseite, die bei Google und in der KI-Suche gefunden wird und Anfragen bringt.",
    nutzen: ["Mehr Anfragen aus der Region", "Messbar, welcher Kanal Kunden bringt", "Schnelle Ladezeiten"],
    bausteine: ["Next.js auf Vercel", "Strukturierte Daten und Sitemap", "Landingpages und Ratgeber", "Anbindung an Ihr CRM"],
  },
  {
    slug: "interne-tools",
    name: "Interne Tools & Formulare",
    icon: "ClipboardList",
    kurz: "Digitale Formulare, Checklisten und Freigaben statt Papier und Excel.",
    nutzen: ["Prozesse laufen überall gleich", "Nachvollziehbar wer was wann gemacht hat", "Auswertbar statt im Ordner"],
    bausteine: ["Formulare und Checklisten", "Freigabe-Workflows", "Rollen und Berechtigungen", "Export und Archiv"],
  },
  {
    slug: "zeiterfassung-einsatzplanung",
    name: "Zeiterfassung & Einsatzplanung",
    icon: "Clock",
    kurz: "Mitarbeitende erfassen Zeit und Material mobil – die Planung sieht alles live.",
    nutzen: ["Korrekte Rapporte ohne Nacharbeit", "Bessere Auslastung", "Schnellere Rechnungsstellung"],
    bausteine: ["Mobile Erfassung mit Projektzuordnung", "Einsatzplan nach Team und Fahrzeug", "Rapporte mit Unterschrift", "Übergabe an Lohn und Faktura"],
  },
];

export function findeLoesung(slug: string) {
  return LOESUNGEN.find((l) => l.slug === slug);
}

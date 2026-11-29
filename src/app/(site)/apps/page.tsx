import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bell, Camera, Check, CreditCard, Smartphone, Upload, WifiOff, Lock, RefreshCw } from "lucide-react";
import { SITE } from "@/lib/site";
import { Abschnitt, Faq } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "App-Entwicklung für iPhone & Android – bis in den App Store",
  description:
    "Wir entwickeln Apps für iOS und Android und veröffentlichen sie im Apple App Store und bei Google Play – inklusive Login, Push, Zahlungen mit TWINT und Abos. Für Schweizer KMU.",
  alternates: { canonical: "/apps" },
};

const FUNKTIONEN = [
  { icon: Smartphone, t: "Eine App, zwei Plattformen", d: "React Native und Expo: ein Code für iPhone und Android – halbe Kosten, gleiche Qualität." },
  { icon: Bell, t: "Push-Mitteilungen", d: "Termine, Status-Updates und Angebote direkt aufs Smartphone Ihrer Kunden." },
  { icon: CreditCard, t: "Zahlungen & Abos", d: "Apple Pay, Google Pay, TWINT, Karten und In-App-Abos (StoreKit, RevenueCat)." },
  { icon: Camera, t: "Kamera, GPS, Unterschrift", d: "Fotos, Standort, Scans und Unterschriften für Rapporte und Abnahmen vor Ort." },
  { icon: WifiOff, t: "Offline-fähig", d: "Erfassen im Keller oder auf der Baustelle – synchronisiert, sobald wieder Netz da ist." },
  { icon: Lock, t: "Login & Datenschutz", d: "Sichere Anmeldung, Rollen, Hosting in der Schweiz oder EU, revDSG-konform." },
];

const STORE_SCHRITTE = [
  "Apple-Developer- und Google-Play-Konto für Ihre Firma einrichten (auf Ihren Namen)",
  "App-Symbol, Screenshots, Beschreibung und Datenschutzangaben für beide Stores",
  "Testversion über TestFlight und Google Play Testing an Ihr Team",
  "Einreichung und Prüfung bei Apple und Google – wir beantworten die Rückfragen",
  "Veröffentlichung, danach Updates über die Stores oder direkt (Over-the-Air)",
];

const FAQ_APPS = [
  {
    f: "Brauche ich eine App oder reicht eine Webseite?",
    a: "Eine App lohnt sich, wenn Ihre Kunden oder Mitarbeitenden sie regelmässig nutzen: Push-Mitteilungen, Kamera, Offline-Erfassung, Zahlungen oder Treueprogramme. Für gelegentliche Nutzung ist oft eine mobile Web-App günstiger – wir beraten Sie ehrlich.",
  },
  {
    f: "Gehört die App im Store meiner Firma?",
    a: "Ja. Die App wird unter Ihrem eigenen Apple- und Google-Konto veröffentlicht. Quellcode und Rechte gehören Ihnen.",
  },
  {
    f: "Was kostet der Betrieb einer App?",
    a: "Apple verlangt rund USD 99 pro Jahr, Google einmalig USD 25. Dazu kommen Hosting und – auf Wunsch – unser Wartungsvertrag für Updates auf neue iOS- und Android-Versionen.",
  },
  {
    f: "Wie lange dauert es bis zur ersten App im Store?",
    a: "Das klickbare Mockup steht in wenigen Tagen. Eine erste Version im Store ist je nach Umfang nach einigen Wochen möglich; die Prüfung durch Apple dauert meist wenige Tage.",
  },
];

export default function AppsSeite() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "App-Entwicklung für iOS und Android",
          serviceType: "Mobile App Entwicklung",
          provider: { "@type": "ProfessionalService", name: SITE.name, url: SITE.url },
          areaServed: { "@type": "Country", name: "Schweiz" },
          url: `${SITE.url}/apps`,
        }}
      />
      <section className="on-dark bg-navy text-white">
        <div className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">App-Entwicklung</p>
            <h1 className="font-display mt-3 text-4xl font-bold leading-tight md:text-5xl">
              Ihre App im <span className="text-cyan">App Store</span> und bei <span className="text-cyan">Google Play</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-mist">
              Von der Idee bis zur Veröffentlichung: Wir entwickeln Apps für iPhone und Android, bringen sie durch die Prüfung von
              Apple und Google und halten sie aktuell – für Ihre Kunden oder Ihre Mitarbeitenden im Feld.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/loesung-finden?loesung=mobile-app" className="btn btn-primary text-lg">
                App-Mockup anfragen <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4" aria-hidden="true">
            {["iOS · iPhone & iPad", "Android · Smartphone & Tablet"].map((t, i) => (
              <div key={t} className={`flex aspect-[9/16] flex-col justify-between rounded-[2rem] border-4 border-navy-3 bg-navy-2 p-5 ${i === 1 ? "mt-10" : ""}`}>
                <div className="mx-auto h-1.5 w-12 rounded-full bg-navy-3" />
                <div className="space-y-2">
                  <div className="h-3 w-3/4 rounded bg-cyan/70" />
                  <div className="h-2 w-full rounded bg-white/15" />
                  <div className="h-2 w-5/6 rounded bg-white/15" />
                  <div className="mt-4 h-10 rounded-xl bg-cyan" />
                </div>
                <p className="text-center text-xs font-semibold text-mist">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Abschnitt eyebrow="Was Ihre App kann" titel="Alles, was eine moderne App braucht">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUNKTIONEN.map(({ icon: I, t, d }) => (
            <li key={t} className="card p-6">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-navy text-cyan">
                <I className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="font-display mt-3 text-lg font-bold">{t}</h3>
              <p className="mt-2 text-ink">{d}</p>
            </li>
          ))}
        </ul>
      </Abschnitt>

      <Abschnitt
        dunkel
        eyebrow="Bis in den Store"
        titel="Wir kümmern uns um Apple und Google."
        text="Die Veröffentlichung ist für viele KMU die grösste Hürde: Konten, Richtlinien, Datenschutzangaben, Prüfungen. Wir übernehmen den ganzen Weg."
      >
        <ol className="grid gap-4 md:grid-cols-5">
          {STORE_SCHRITTE.map((s, i) => (
            <li key={s} className="rounded-2xl bg-navy-2 p-5">
              <p className="font-display text-3xl font-bold text-cyan">{i + 1}</p>
              <p className="mt-2 text-mist">{s}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-6 text-mist">
          <span className="inline-flex items-center gap-2"><Upload className="h-5 w-5 text-cyan" aria-hidden="true" /> Apple App Store</span>
          <span className="inline-flex items-center gap-2"><Upload className="h-5 w-5 text-cyan" aria-hidden="true" /> Google Play</span>
          <span className="inline-flex items-center gap-2"><RefreshCw className="h-5 w-5 text-cyan" aria-hidden="true" /> Updates & Wartung</span>
        </div>
      </Abschnitt>

      <Abschnitt eyebrow="Beispiele" titel="Apps, die wir für KMU bauen">
        <ul className="grid gap-3 md:grid-cols-2">
          {[
            "Kunden-App mit Terminbuchung, Treuepunkten und Push (Coiffeur, Garage, Fitness)",
            "Rapport-App für Handwerk und Service mit Zeit, Material, Fotos und Unterschrift",
            "Mitglieder-App für Vereine und Studios mit Check-in und Kursplan",
            "Bestell-App für Gastronomie, Hofläden und B2B-Kunden mit TWINT",
            "Mieter- oder Patienten-App mit Meldungen, Dokumenten und Nachrichten",
            "Interne App für Checklisten, Kontrollen und Schichtpläne",
          ].map((b) => (
            <li key={b} className="card flex gap-3 p-5">
              <Check className="mt-1 h-5 w-5 shrink-0 text-teal" aria-hidden="true" /> {b}
            </li>
          ))}
        </ul>
      </Abschnitt>

      <Abschnitt eyebrow="Häufige Fragen" titel="Zu Apps">
        <Faq eintraege={FAQ_APPS} />
      </Abschnitt>

      <CtaBand titel="Ihre App – zuerst als klickbares Mockup." href="/loesung-finden?loesung=mobile-app" />
    </>
  );
}

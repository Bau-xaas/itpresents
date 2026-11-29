import Link from "next/link";
import { ArrowRight, MapPin, FileSearch, Users, Gauge, Smartphone } from "lucide-react";
import { BRANCHEN } from "@/lib/branchen";
import { Abschnitt, Ablauf, BranchenGrid, Faq, Liefermodell, LoesungenGrid } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="on-dark bg-navy text-white">
        <div className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">Software-Entwicklung &amp; Beratung für Schweizer KMU</p>
            <h1 className="font-display mt-4 text-4xl font-bold leading-[1.05] md:text-6xl">
              Ihre Branche. Ihre Software. <span className="text-cyan">Ein Ansprechpartner.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-mist">
              Wir analysieren Ihre Abläufe in der Schweiz, zeigen Ihnen in wenigen Tagen ein klickbares Mockup und setzen
              die Lösung mit geprüften Entwicklungspartnern um – geführt, getestet und betrieben von uns.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/loesung-finden" className="btn btn-primary text-lg">
                Mockup anfragen <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link href="/branchen" className="btn btn-ghost text-lg text-white">
                {BRANCHEN.length} Branchen ansehen
              </Link>
            </div>
          </div>
          <ul className="grid gap-3">
            {[
              { icon: MapPin, t: "Ansprechpartner in der Schweiz", d: "Ein SPOC von der Idee bis zum Betrieb." },
              { icon: FileSearch, t: "Saubere Business-Analyse", d: "Requirements Engineering statt Rätselraten." },
              { icon: Users, t: "Starke Entwicklungspartner", d: "Feste Teams in Europa, Qualität durch uns geprüft." },
              { icon: Gauge, t: "Messbare Wirkung", d: "Kennzahlen vor und nach der Einführung." },
            ].map(({ icon: I, t, d }) => (
              <li key={t} className="flex gap-4 rounded-2xl bg-navy-2 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan/15 text-cyan">
                  <I className="h-6 w-6" aria-hidden="true" />
                </span>
                <span>
                  <span className="font-display block text-lg font-bold">{t}</span>
                  <span className="text-mist">{d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Abschnitt
        eyebrow="Branchen"
        titel="Wir sprechen die Sprache Ihrer Branche."
        text="Ob Baustelle, Praxis, Werkstatt oder Treuhandbüro: Wählen Sie Ihre Branche und sehen Sie, welche Lösungen Betrieben wie Ihrem heute Zeit und Geld sparen."
      >
        <BranchenGrid />
      </Abschnitt>

      <Abschnitt
        dunkel
        eyebrow="Unser Liefermodell"
        titel="Schweizer Führung. Europäische Umsetzungskraft."
        text="Sie haben einen einzigen Ansprechpartner. Wir verstehen Ihr Geschäft, schreiben die Anforderungen, führen die Entwicklung und stehen für die Qualität ein. Die Programmierung übernehmen eingespielte Partnerteams – das macht individuelle Software für KMU bezahlbar."
      >
        <Liefermodell />
        <Link href="/vorgehen" className="mt-8 inline-flex items-center gap-2 font-semibold text-cyan">
          Mehr zum Vorgehen <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Abschnitt>

      <Abschnitt eyebrow="So arbeiten wir" titel="Vom Klick zum laufenden System – in sechs Schritten.">
        <Ablauf />
      </Abschnitt>

      <section className="bg-cyan-soft">
        <div className="container-x grid gap-10 py-16 md:py-20 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">App-Entwicklung</p>
            <h2 className="font-display mt-2 text-3xl font-bold md:text-4xl">Ihre eigene App – im App Store und bei Google Play.</h2>
            <p className="mt-4 max-w-2xl text-lg text-ink">
              Wir entwickeln Apps für iPhone und Android mit Push, Zahlungen (TWINT, Apple Pay, Google Pay), Kamera und
              Offline-Erfassung – und bringen sie für Sie durch die Prüfung von Apple und Google.
            </p>
            <Link href="/apps" className="btn btn-dark mt-6">
              Mehr zur App-Entwicklung <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {["iOS & Android aus einem Code", "Veröffentlichung in beiden Stores", "Push, Abos & TWINT", "Updates & Wartung"].map((t) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl bg-white p-4 font-semibold">
                <Smartphone className="h-5 w-5 shrink-0 text-teal" aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white">
        <div className="container-x py-16 md:py-20">
          <p className="eyebrow">Lösungen</p>
          <h2 className="font-display mt-2 max-w-3xl text-3xl font-bold md:text-4xl">Was wir für Sie bauen</h2>
          <div className="mt-10">
            <LoesungenGrid />
          </div>
        </div>
      </section>

      <Abschnitt
        eyebrow="Warum IT-PRESENTS"
        titel="Erfahrung aus Konzern-IT, Bau und eigener Plattform-Entwicklung."
        text="Hinter IT-PRESENTS steht Dario Cataldo: über 13 Jahre zwischen Business und Technik – IT-Service- und Produktmanagement bei UBS, Vendor-Management bei KPMG, Systemtechnik bei Credit Suisse und Microsoft, Bauleitung und Digitalisierung im Immobilienbereich. Heute entwickelt er mit KI-gestützten Methoden eigene SaaS-Plattformen, die im Markt laufen."
      >
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { k: "Branchenwissen", v: "Banken, Energie, Beratung, Bau und Immobilien – aus eigener Praxis." },
            { k: "Service Management", v: "SLAs, KPIs, Release- und Change-Management für stabile Systeme." },
            { k: "Eigene Plattformen", v: "Bau-XaaS und Tipbetween: entwickelt, betrieben, mit CRM und Zahlungen." },
          ].map((x) => (
            <div key={x.k} className="card p-6">
              <p className="font-display text-xl font-bold">{x.k}</p>
              <p className="mt-2 text-ink">{x.v}</p>
            </div>
          ))}
        </div>
        <Link href="/ueber-uns" className="mt-8 inline-flex items-center gap-2 font-semibold text-teal">
          Über uns <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Abschnitt>

      <Abschnitt eyebrow="Häufige Fragen" titel="Gut zu wissen">
        <Faq />
      </Abschnitt>

      <CtaBand />
    </>
  );
}

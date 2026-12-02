import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarCheck, FileSearch, Gauge, MapPin, Sparkles, Users } from "lucide-react";
import { BRANCHEN } from "@/lib/branchen";
import { alleArtikel } from "@/lib/ratgeber";
import { ArtikelKarte } from "@/components/ArtikelKarte";
import { Abschnitt, Ablauf, BranchenGrid, Faq, Liefermodell } from "@/components/Bausteine";
import { CtaBand } from "@/components/CtaBand";
import { HeroHub } from "@/components/HeroHub";
import { Icon } from "@/components/Icon";
import { CrmMockup, DashboardMockup, KalenderMockup, KiMockup, PhoneMockup } from "@/components/Mockups";
import { Kippen, Reveal, Stagger, StaggerItem, WortTitel, Zaehler } from "@/components/motion";

const VERSPRECHEN = [
  { icon: MapPin, t: "Ansprechpartner in der Schweiz", d: "Ein SPOC von der Idee bis zum Betrieb." },
  { icon: FileSearch, t: "Saubere Business-Analyse", d: "Requirements Engineering statt Rätselraten." },
  { icon: Users, t: "Starke Entwicklungspartner", d: "Feste Teams in Europa, Qualität durch uns geprüft." },
  { icon: Gauge, t: "Messbare Wirkung", d: "Kennzahlen vor und nach der Einführung." },
];

function BranchenBand() {
  const haelfte = Math.ceil(BRANCHEN.length / 2);
  const reihen = [BRANCHEN.slice(0, haelfte), BRANCHEN.slice(haelfte)];
  return (
    <div className="mask-fade-x space-y-3 overflow-hidden py-2" aria-label="Branchen">
      {reihen.map((reihe, r) => (
        <div key={r} className={`flex w-max gap-3 hover:[animation-play-state:paused] ${r ? "animate-marquee-rev" : "animate-marquee"}`}>
          {[...reihe, ...reihe].map((b, i) => (
            <Link
              key={`${b.slug}-${i}`}
              href={`/branchen/${b.slug}`}
              tabIndex={i >= reihe.length ? -1 : undefined}
              aria-hidden={i >= reihe.length ? true : undefined}
              className="glass flex items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <Icon name={b.icon} className="h-4 w-4 text-cyan" /> {b.name}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}

function Kachel({
  href, eyebrow, titel, text, children, className = "", dunkel = false,
}: { href: string; eyebrow: string; titel: string; text: string; children: React.ReactNode; className?: string; dunkel?: boolean }) {
  return (
    <StaggerItem as="div" className={className}>
      <Link
        href={href}
        className={`spotlight group flex h-full flex-col overflow-hidden rounded-[1.75rem] border p-6 transition duration-500 hover:-translate-y-1 md:p-8 ${
          dunkel ? "on-dark border-white/10 bg-navy text-white" : "border-line bg-white hover:shadow-2xl hover:shadow-navy/10"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h3 className="font-display mt-3 text-2xl font-bold leading-tight md:text-3xl">{titel}</h3>
            <p className={`mt-2 max-w-md ${dunkel ? "text-mist" : "text-ink"}`}>{text}</p>
          </div>
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition duration-300 group-hover:rotate-45 ${dunkel ? "bg-white/10 text-cyan" : "bg-paper text-teal"}`}>
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-8 flex flex-1 items-end transition duration-700 group-hover:scale-[1.02]">{children}</div>
      </Link>
    </StaggerItem>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="on-dark bg-navy text-white">
        <div aria-hidden="true" className="absolute -left-40 top-20 -z-10 h-[30rem] w-[30rem] rounded-full bg-cyan/20 blur-[120px] animate-aurora" />
        <div aria-hidden="true" className="absolute -right-20 top-0 -z-10 h-[34rem] w-[34rem] rounded-full bg-violet/30 blur-[120px] animate-aurora [animation-delay:-8s]" />
        <div className="container-x grid gap-10 pb-16 pt-12 md:pt-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:pb-24">
          <div>
            <Reveal>
              <p className="glass inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm text-mist">
                <span className="rounded-full bg-cyan px-2.5 py-0.5 text-xs font-bold text-navy">Neu</span>
                Klickbares Mockup zum Fixpreis – in wenigen Tagen
              </p>
            </Reveal>
            <WortTitel
              className="font-display mt-6 text-[2.75rem] font-bold leading-[1] sm:text-6xl lg:text-[4.6rem]"
              teile={[{ text: "Ihre Branche. Ihre Software." }, { text: "Ein Ansprechpartner.", akzent: true }]}
            />
            <Reveal delay={0.5}>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-mist">
                Wir analysieren Ihre Abläufe in der Schweiz, zeigen Ihnen in wenigen Tagen ein klickbares Mockup und setzen
                die Lösung mit geprüften Entwicklungspartnern um – geführt, getestet und betrieben von uns.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/loesung-finden" className="btn btn-primary px-6 py-3.5 text-lg">
                  Mockup anfragen <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <Link href="/branchen" className="btn btn-ghost px-6 py-3.5 text-lg text-white">
                  {BRANCHEN.length} Branchen ansehen
                </Link>
              </div>
              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/10 pt-6">
                {[
                  { z: 13, s: "+", t: "Jahre Business & IT" },
                  { z: BRANCHEN.length, s: "", t: "Branchen abgedeckt" },
                  { z: 1, s: "", t: "Ansprechpartner" },
                ].map((k) => (
                  <div key={k.t}>
                    <dt className="sr-only">{k.t}</dt>
                    <dd className="font-display text-3xl font-bold md:text-4xl"><Zaehler bis={k.z} suffix={k.s} /></dd>
                    <dd className="mt-1 text-sm text-mist">{k.t}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
          <Reveal delay={0.3} className="relative">
            <HeroHub />
          </Reveal>
        </div>
        <div className="pb-16">
          <BranchenBand />
        </div>
      </section>

      {/* Versprechen */}
      <section className="relative z-10 -mt-px">
        <div className="container-x py-20 md:py-28">
          <Stagger as="div" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERSPRECHEN.map(({ icon: I, t, d }) => (
              <StaggerItem as="div" key={t} className="card spotlight p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-cyan">
                  <I className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="font-display mt-5 text-lg font-bold">{t}</p>
                <p className="mt-1 text-ink">{d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Lösungen als Bento */}
      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Lösungen</p>
              <h2 className="font-display mt-3 max-w-2xl text-4xl font-bold leading-[1.05] md:text-5xl">
                Was wir für Sie <span className="accent-serif text-gradient-dark">bauen</span>.
              </h2>
            </div>
            <Link href="/loesungen" className="btn btn-dark self-start md:self-auto">
              Alle Lösungen <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <Stagger as="div" className="mt-12 grid gap-4 lg:grid-cols-6">
            <Kachel
              dunkel
              className="lg:col-span-4"
              href="/loesungen/kundenportal"
              eyebrow="Portale & Dashboards"
              titel="Ihr Betrieb auf einen Blick."
              text="Kundenportale, Cockpits und Auswertungen – Aufträge, Dokumente und Kennzahlen an einem Ort."
            >
              <Kippen className="w-full" staerke={5}>
                <DashboardMockup />
              </Kippen>
            </Kachel>
            <Kachel
              dunkel
              className="lg:col-span-2"
              href="/apps"
              eyebrow="Apps"
              titel="iPhone & Android."
              text="Bis in den App Store und zu Google Play."
            >
              <div className="mx-auto w-full scale-90 md:scale-100">
                <PhoneMockup className="!w-[230px]" />
              </div>
            </Kachel>
            <Kachel
              className="lg:col-span-2"
              href="/loesungen/crm-vertrieb"
              eyebrow="CRM & Vertrieb"
              titel="Kein Lead geht verloren."
              text="Pipeline, Kampagnen und Nachfassen."
            >
              <CrmMockup className="w-full" />
            </Kachel>
            <Kachel
              className="lg:col-span-2"
              href="/loesungen/terminbuchung"
              eyebrow="Terminbuchung"
              titel="Kunden buchen selbst."
              text="Mit Erinnerung und Kalender-Sync."
            >
              <KalenderMockup className="w-full" />
            </Kachel>
            <Kachel
              dunkel
              className="lg:col-span-2"
              href="/loesungen/ki-automatisierung"
              eyebrow="KI & Automatisierung"
              titel="Routine an die KI."
              text="Offerten, Mails und Belege – vorbereitet, Sie geben frei."
            >
              <KiMockup className="w-full" />
            </Kachel>
          </Stagger>
        </div>
      </section>

      <Abschnitt
        dunkel
        eyebrow="Unser Liefermodell"
        titel="Schweizer Führung. Europäische Umsetzungskraft."
        text="Sie haben einen einzigen Ansprechpartner. Wir verstehen Ihr Geschäft, schreiben die Anforderungen, führen die Entwicklung und stehen für die Qualität ein. Die Programmierung übernehmen eingespielte Partnerteams – das macht individuelle Software für KMU bezahlbar."
      >
        <Liefermodell />
        <Link href="/vorgehen" className="mt-12 inline-flex items-center gap-2 font-semibold text-cyan hover:gap-3 transition-all">
          Mehr zum Vorgehen <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Abschnitt>

      <Abschnitt eyebrow="So arbeiten wir" titel="Vom Klick zum laufenden System – in sechs Schritten.">
        <Ablauf />
      </Abschnitt>

      {/* Apps */}
      <section className="px-3">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-cyan-soft via-white to-violet-soft">
            <div className="grid items-center gap-10 p-8 md:p-14 lg:grid-cols-[1.2fr_1fr]">
              <Reveal>
                <p className="eyebrow">App-Entwicklung</p>
                <h2 className="font-display mt-3 text-4xl font-bold leading-[1.05] md:text-5xl">
                  Ihre eigene App – im <span className="accent-serif text-gradient-dark">App Store</span> und bei Google Play.
                </h2>
                <p className="mt-5 max-w-xl text-lg text-ink">
                  Wir entwickeln Apps für iPhone und Android mit Push, Zahlungen (TWINT, Apple Pay, Google Pay), Kamera und
                  Offline-Erfassung – und bringen sie für Sie durch die Prüfung von Apple und Google.
                </p>
                <ul className="mt-6 grid max-w-xl gap-2 sm:grid-cols-2">
                  {["iOS & Android aus einem Code", "Veröffentlichung in beiden Stores", "Push, Abos & TWINT", "Updates & Wartung"].map((t) => (
                    <li key={t} className="flex items-center gap-2.5 font-semibold">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-navy text-cyan"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" /></span>
                      {t}
                    </li>
                  ))}
                </ul>
                <Link href="/apps" className="btn btn-dark mt-8">
                  Mehr zur App-Entwicklung <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Reveal>
              <Reveal delay={0.15} className="relative py-6">
                <div aria-hidden="true" className="absolute inset-10 rounded-full bg-gradient-to-br from-cyan/50 to-violet/50 blur-3xl" />
                <Kippen className="relative">
                  <PhoneMockup className="animate-float" />
                </Kippen>
                <div className="absolute bottom-6 left-0 hidden rounded-2xl border border-line bg-white p-3 shadow-xl sm:block" aria-hidden="true">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-soft text-teal"><CalendarCheck className="h-5 w-5" /></span>
                    <div className="text-sm">
                      <p className="font-semibold">Im Store veröffentlicht</p>
                      <p className="text-xs text-ink">iOS &amp; Android</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <Abschnitt
        eyebrow="Branchen"
        titel="Wir sprechen die Sprache Ihrer Branche."
        text="Ob Baustelle, Praxis, Werkstatt oder Treuhandbüro: Wählen Sie Ihre Branche und sehen Sie, welche Lösungen Betrieben wie Ihrem heute Zeit und Geld sparen."
      >
        <BranchenGrid />
      </Abschnitt>

      {/* Über */}
      <section className="on-dark bg-navy text-white">
        <div className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <Reveal>
            <p className="eyebrow">Warum IT-PRESENTS</p>
            <h2 className="font-display mt-3 text-4xl font-bold leading-[1.05] md:text-5xl">
              Erfahrung aus Konzern-IT, Bau und <span className="accent-serif text-gradient">eigenen Plattformen</span>.
            </h2>
            <p className="mt-5 text-lg text-mist">
              Hinter IT-PRESENTS steht Dario Cataldo: über 13 Jahre zwischen Business und Technik – IT-Service- und
              Produktmanagement bei UBS, Vendor-Management bei KPMG, Systemtechnik bei Credit Suisse und Microsoft, Bauleitung
              und Digitalisierung im Immobilienbereich. Heute entwickelt er mit KI-gestützten Methoden eigene SaaS-Plattformen,
              die im Markt laufen.
            </p>
            <Link href="/ueber-uns" className="mt-8 inline-flex items-center gap-2 font-semibold text-cyan transition-all hover:gap-3">
              Über uns <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <Stagger as="div" className="grid gap-4">
            {[
              { k: "Branchenwissen", v: "Banken, Energie, Beratung, Bau und Immobilien – aus eigener Praxis.", n: "01" },
              { k: "Service Management", v: "SLAs, KPIs, Release- und Change-Management für stabile Systeme.", n: "02" },
              { k: "Eigene Plattformen", v: "Bau-XaaS: entwickelt, betrieben, mit CRM und Zahlungen.", n: "03" },
            ].map((x) => (
              <StaggerItem as="div" key={x.k} className="glass spotlight flex gap-5 rounded-3xl p-6">
                <span className="font-display text-3xl font-bold text-gradient">{x.n}</span>
                <div>
                  <p className="font-display text-xl font-bold">{x.k}</p>
                  <p className="mt-1 text-mist">{x.v}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {alleArtikel().length > 0 && (
        <section className="container-x pt-20 md:pt-28">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Ratgeber</p>
              <h2 className="font-display mt-3 max-w-2xl text-4xl font-bold leading-[1.05] md:text-5xl">
                Wissen, das Ihnen <span className="accent-serif text-gradient-dark">Geld spart</span>.
              </h2>
            </div>
            <Link href="/ratgeber" className="btn btn-dark self-start md:self-auto">
              Zum Ratgeber <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <Stagger as="div" className="mt-10 grid gap-4 md:grid-cols-3">
            {alleArtikel().slice(0, 3).map((a) => (
              <StaggerItem as="div" key={a.slug}>
                <ArtikelKarte a={a} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <Abschnitt eyebrow="Häufige Fragen" titel="Gut zu wissen">
        <Faq />
      </Abschnitt>

      <CtaBand />
    </>
  );
}

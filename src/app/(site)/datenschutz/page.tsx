import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Datenschutz", alternates: { canonical: "/datenschutz" } };

export default function Datenschutz() {
  return (
    <div className="container-x max-w-3xl py-16">
      <h1 className="font-display text-4xl font-bold">Datenschutzerklärung</h1>
      <p className="mt-2 text-sm text-ink">Entwurf – vor dem Livegang juristisch prüfen lassen.</p>
      <div className="mt-8 space-y-6 text-ink">
        <section>
          <h2 className="font-display text-xl font-bold text-navy">Verantwortlich</h2>
          <p>{SITE.name}, {SITE.inhaber}, {SITE.ort}, {SITE.email}</p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-navy">Anfragen über den Konfigurator</h2>
          <p>
            Wenn Sie ein Mockup anfragen, speichern wir Ihre Angaben (Firma, Name, Kontaktdaten, Branche, Bedarf, Beschreibung)
            um Ihre Anfrage zu bearbeiten und Sie zu kontaktieren. Rechtsgrundlage ist die Anbahnung eines Vertrags. Die Daten
            werden in unserem CRM gespeichert und nicht an Dritte verkauft. Werbung per E-Mail senden wir nur mit Ihrer Einwilligung.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-navy">Herkunft Ihres Besuchs</h2>
          <p>
            Wir setzen keine Cookies zu Werbezwecken. Im Speicher Ihres Browsers merken wir uns für 90 Tage, über welchen Kanal Sie
            zu uns gekommen sind (z. B. Suchmaschine oder LinkedIn), und übermitteln diese Angabe nur zusammen mit einer Anfrage.
            Das berechtigte Interesse ist die Messung, welche Kanäle Anfragen bringen.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-navy">Hosting und Auftragsbearbeiter</h2>
          <p>[Hosting-Anbieter (z. B. Vercel), Datenbank (z. B. Supabase, Region), E-Mail-Versand (z. B. Resend) und Entwicklungspartner nennen.]</p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-navy">Ihre Rechte</h2>
          <p>Sie können jederzeit Auskunft, Berichtigung oder Löschung Ihrer Daten verlangen: {SITE.email}</p>
        </section>
      </div>
    </div>
  );
}

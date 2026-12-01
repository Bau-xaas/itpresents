import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic", "normal"], variable: "--font-instrument", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} – Individuelle Software für Schweizer KMU`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.beschreibung,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "de_CH",
    siteName: SITE.name,
    title: `${SITE.name} – Individuelle Software für Schweizer KMU`,
    description: SITE.beschreibung,
  },
  twitter: { card: "summary_large_image" },
  robots: process.env.TESTSEITE === "1" ? { index: false, follow: false } : { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH" className={`${geist.variable} ${bricolage.variable} ${instrument.variable}`}>
      <body className="font-sans antialiased">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            name: SITE.name,
            url: SITE.url,
            logo: `${SITE.url}/logo.svg`,
            description: SITE.beschreibung,
            founder: { "@type": "Person", name: SITE.inhaber },
            areaServed: { "@type": "Country", name: "Schweiz" },
            knowsLanguage: ["de", "en"],
            sameAs: [SITE.social.linkedin].filter(Boolean),
          }}
        />
        {children}
      </body>
    </html>
  );
}

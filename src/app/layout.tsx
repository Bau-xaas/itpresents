import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });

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
    images: [{ url: "/og.png", width: 1250, height: 1250, alt: SITE.name }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.png", apple: "/icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH" className={`${inter.variable} ${grotesk.variable}`}>
      <body className="font-sans antialiased">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            name: SITE.name,
            url: SITE.url,
            logo: `${SITE.url}/icon.png`,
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

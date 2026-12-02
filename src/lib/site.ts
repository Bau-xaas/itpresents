export const SITE = {
  name: "IT-PRESENTS",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://it-presents.ch").replace(/\/$/, ""),
  claim: "Individuelle Software für Schweizer KMU – aus jeder Branche.",
  beschreibung:
    "IT-PRESENTS entwickelt individuelle Software, Portale, Apps und KI-Lösungen für Schweizer KMU. Ein Ansprechpartner in der Schweiz, saubere Business-Analyse, Umsetzung mit geprüften Entwicklungspartnern in Europa.",
  inhaber: "Dario Cataldo",
  email: "[hallo@it-presents.ch]",
  telefon: "[+41 xx xxx xx xx]",
  ort: "[Ort]",
  region: "Schweiz",
  social: {
    linkedin: "https://www.linkedin.com/in/dcataldo-0041798887888-dario/",
    instagram: "",
    facebook: "",
  },
} as const;

export const NAV = [
  { href: "/branchen", label: "Branchen" },
  { href: "/loesungen", label: "Lösungen" },
  { href: "/apps", label: "Apps" },
  { href: "/vorgehen", label: "Vorgehen" },
  { href: "/ratgeber", label: "Ratgeber" },
  { href: "/ueber-uns", label: "Über uns" },
] as const;

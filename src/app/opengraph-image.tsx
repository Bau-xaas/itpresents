import { ImageResponse } from "next/og";
import { MARKE_DATA_URI } from "@/lib/marke";

export const alt = "it.presents – Individuelle Software für Schweizer KMU";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: 72, color: "white", background: "#0A0F1F",
          backgroundImage: "radial-gradient(circle at 90% 0%, rgba(139,124,255,.45), transparent 55%), radial-gradient(circle at 0% 100%, rgba(52,229,196,.3), transparent 50%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={MARKE_DATA_URI} width={84} height={84} alt="" />
          <div style={{ display: "flex", fontSize: 52, fontWeight: 700, letterSpacing: -2 }}>
            it<span style={{ color: "#34E5C4" }}>.</span>presents
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3, maxWidth: 980 }}>
            Ihre Branche. Ihre Software. Ein Ansprechpartner.
          </div>
          <div style={{ marginTop: 24, fontSize: 30, color: "#A6AFC6" }}>
            Individuelle Software, Portale, Apps und KI für Schweizer KMU
          </div>
        </div>
      </div>
    ),
    size,
  );
}

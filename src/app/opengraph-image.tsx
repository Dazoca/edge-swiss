import { ImageResponse } from "next/og";
import { getBrand } from "@/lib/skin";

export const alt = "Spot the Ball prize competitions in South Africa";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default site share card, Raster paper style. */
export default async function OpengraphImage() {
  const { name } = await getBrand();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#edece8", color: "#0a0a0a", padding: 56, fontFamily: "Helvetica, Arial, sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: "#5c5b57" }}>
          <span>{name}</span>
          <span>Spot the Ball · South Africa</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 104, fontWeight: 700, lineHeight: 0.92, letterSpacing: -4 }}>Spot the ball.</div>
          <div style={{ fontSize: 104, fontWeight: 700, lineHeight: 0.92, letterSpacing: -4, color: "#2f4bff" }}>Win the prize.</div>
          <div style={{ fontSize: 30, marginTop: 22, color: "#5c5b57" }}>Cars, watches, gold and cash. Tickets from R10.</div>
        </div>
        <div style={{ display: "flex", borderTop: "2px solid #0a0a0a", paddingTop: 18, fontSize: 22, letterSpacing: 3, textTransform: "uppercase" }}>
          <span>Skill competition · 18+ · Closest pick wins</span>
        </div>
      </div>
    ),
    size
  );
}

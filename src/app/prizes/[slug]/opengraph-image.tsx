import { ImageResponse } from "next/og";
import { getPrize, getOffer } from "@/lib/data";
import { absoluteUrl, SITE_URL } from "@/lib/seo";
import { randShort } from "@/lib/utils";

export const alt = "Edge Swiss prize";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Per-prize share card: the prize photo, name, value and the entry price. */
export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [prize, offer] = await Promise.all([getPrize(slug), getOffer(slug)]);
  const title = prize ? `${prize.brand} ${prize.model}` : "Edge Swiss prize";
  const value = prize ? randShort(prize.rrpCents) : "";
  const from = offer ? `Tickets from R${Math.round(offer.ticketPriceCents / 100)}` : "Spot the Ball · South Africa";
  const photo = prize?.images?.find((u) => u.startsWith("http") || u.startsWith("/"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f3f0e8", color: "#171614", fontFamily: "Helvetica, Arial, sans-serif" }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={absoluteUrl(photo)} alt="" width={560} height={630} style={{ width: 560, height: 630, objectFit: "cover" }} />
        ) : (
          <div style={{ width: 560, height: 630, background: "#e8e3d8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 700, letterSpacing: -2 }}>EDGE</div>
        )}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 44 }}>
          <div style={{ fontSize: 20, letterSpacing: 3, textTransform: "uppercase", color: "#6b665d", display: "flex", justifyContent: "space-between" }}>
            <span>Edge Swiss</span>
            <span>Spot the Ball</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>{title}</div>
            <div style={{ fontSize: 34, marginTop: 14, color: "#1f3a2e", fontWeight: 700 }}>{`${value} prize`}</div>
            <div style={{ fontSize: 26, marginTop: 10, color: "#6b665d" }}>{from}</div>
          </div>
          <div style={{ display: "flex", borderTop: "2px solid #171614", paddingTop: 14, fontSize: 16, letterSpacing: 1.5, textTransform: "uppercase" }}>
            {`18+ · Skill competition · ${SITE_URL.replace(/^https?:\/\//, "")}`}
          </div>
        </div>
      </div>
    ),
    size
  );
}

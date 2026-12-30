import type { PlayRow } from "@/lib/data/rows";

/** The prizes that come first everywhere, in this order, so the first cards are always four different colours. */
const LEAD = ["vw-polo-gti", "rolex-submariner-date", "gold-krugerrand-10oz", "gold-bar-100g", "win-land-rover-defender-90", "apple-setup-pro"];
/** Names too long for a card. The prize page has the full name. */
const SHORT: Record<string, string> = {
  "win-land-rover-defender-90": "Defender 90", "gold-krugerrand-10oz": "10 oz Krugerrand", "gold-bar-100g": "100 g Gold Bar", "rolex-submariner-date": "Rolex Submariner",
  "louis-vuitton-wardrobe": "Louis Vuitton Wardrobe", "sony-home-cinema": "Sony Bravia Theatre", "pretoria-cape-town-luxury-train": "Pretoria to Cape Town by Train",
};

/** Open prizes first, and the lead prizes first of those. The rest keep the order set in admin. */
export function leadFirst(rows: PlayRow[]): PlayRow[] {
  const rank = (r: PlayRow) => { const i = LEAD.indexOf(r.prizeSlug); return (r.live ? 0 : 1000) + (i < 0 ? LEAD.length : i); };
  return [...rows].sort((a, b) => rank(a) - rank(b));
}
export const homePrizes = (rows: PlayRow[]) => rows.filter((r) => r.live).slice(0, LEAD.length);
export const shortName = (r: { prizeSlug: string; prizeName: string }) => SHORT[r.prizeSlug] ?? r.prizeName;

import type { PlayRow } from "@/lib/data/rows";

/** The prizes that lead the home page, in this order. Any that are not live are filled from the list. */
const LEAD = ["vw-polo-gti", "gold-krugerrand-10oz", "rolex-submariner-date", "win-land-rover-defender-90", "apple-setup-pro", "gold-bar-100g", "louis-vuitton-wardrobe", "mini-cooper-s"];
/** Names too long for a phone card. The prize page has the full name. */
const SHORT: Record<string, string> = { "win-land-rover-defender-90": "Defender 90", "gold-krugerrand-10oz": "10 oz Krugerrand", "gold-bar-100g": "100 g Gold Bar", "louis-vuitton-wardrobe": "Louis Vuitton Wardrobe" };

export function homePrizes(rows: PlayRow[]): PlayRow[] {
  const live = rows.filter((r) => r.live);
  const lead = LEAD.flatMap((s) => live.find((r) => r.prizeSlug === s) ?? []);
  return [...lead, ...live.filter((r) => !lead.includes(r))].slice(0, LEAD.length);
}

export const shortName = (r: PlayRow) => SHORT[r.prizeSlug] ?? r.prizeName;

import type { FieldTone } from "@/components/motion/PrizeField";

/** Colour field and poster word for each prize. Acid Signal palette — one identity per prize. */
const FIELDS: Record<string, { tone: FieldTone; word: string }> = {
  // Cars
  "vw-polo-gti":           { tone: "cobalt",  word: "GTI" },
  "toyota-hilux-legend":   { tone: "lilac",   word: "HILUX" },
  "mini-cooper-s":         { tone: "ink",     word: "COOPER" },
  "mercedes-c200-amg":     { tone: "signal",  word: "AMG" },
  // Gold
  "gold-krugerrand-10oz":  { tone: "lime",    word: "GOLD" },
  "gold-bar-100g":         { tone: "lime",    word: "999.9" },
  // Tech
  "apple-setup-pro":       { tone: "ink",     word: "PRO" },
  "sony-home-cinema":      { tone: "cobalt",  word: "BRAVIA" },
  // Travel
  "maldives-7-nights":     { tone: "cobalt",  word: "VELAA" },
  "cape-winelands-weekend":{ tone: "lilac",   word: "FRANSCH" },
  // Watch
  "rolex-submariner-date": { tone: "ink",     word: "SUB" },
  // Art
  "south-african-art-collection": { tone: "lilac", word: "ART" },
  // Cash
  "cash-r100k":            { tone: "lime",    word: "R100K" },
  // Luxury
  "louis-vuitton-wardrobe":{ tone: "signal",  word: "LV" },
};

export function prizeField(slug: string, override?: { fieldWord?: string; fieldTone?: FieldTone }): { tone: FieldTone; word: string } {
  const base = FIELDS[slug] ?? { tone: "cobalt" as FieldTone, word: "EDGE" };
  return { tone: "lilac" as FieldTone, word: override?.fieldWord || base.word };
}

/** Uploaded (storage-hosted) photos only; seeded /prizes/*.jpg placeholders keep the flat colour field. */
export function uploadedImages(images?: string[]): string[] {
  return (images ?? []).filter((u) => u.startsWith("https://") || u.startsWith("/prizes/"));
}

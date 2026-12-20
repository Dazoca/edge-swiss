import type { FieldTone } from "@/components/motion/PrizeField";

/** Colour field and poster word for each prize. Acid Signal palette, one field per car. */
const FIELDS: Record<string, { tone: FieldTone; word: string }> = {
  "vw-polo-gti": { tone: "cobalt", word: "GTI" },
  "toyota-hilux-legend": { tone: "lilac", word: "HILUX" },
  "mini-cooper-s": { tone: "ink", word: "COOPER" },
};

export function prizeField(slug: string): { tone: FieldTone; word: string } {
  return FIELDS[slug] ?? { tone: "cobalt", word: "EDGE" };
}

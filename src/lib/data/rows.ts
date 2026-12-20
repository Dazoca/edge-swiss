import { listCompetitions, getPrize } from "./index";
import { prizeField } from "@/lib/brand";
import type { FieldTone } from "@/components/motion/PrizeField";

/** Plain competition rows for the basket and the game (safe to pass to client components). */
export type PlayRow = {
  slug: string;
  number: string;
  prizeSlug: string;
  prizeName: string;
  kind: string;
  category: string;
  priceCents: number;
  valueCents: number;
  image: string;
  closesAt: string;
  live: boolean;
  tone: FieldTone;
  word: string;
};

export function playRows(): PlayRow[] {
  return listCompetitions().flatMap((c) => {
    const p = getPrize(c.prizeSlug);
    if (!p) return [];
    const f = prizeField(p.slug);
    return [{
      slug: c.slug,
      number: c.number,
      prizeSlug: p.slug,
      prizeName: `${p.brand} ${p.model}`,
      kind: p.bodyType,
      category: p.category,
      priceCents: c.ticketPriceCents,
      valueCents: p.rrpCents,
      image: p.image,
      closesAt: c.closesAt,
      live: c.status === "live",
      tone: f.tone,
      word: f.word,
    }];
  });
}

/** Ticket price in cents for every competition, keyed by competition slug. */
export function priceMap(): Record<string, number> {
  return Object.fromEntries(listCompetitions().map((c) => [c.slug, c.ticketPriceCents]));
}

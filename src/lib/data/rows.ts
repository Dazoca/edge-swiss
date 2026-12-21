import { catalogue } from "./index";
import { prizeField, uploadedImages } from "@/lib/brand";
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
  /** The game image: the competition's game_images row, else the prize photo (legacy fixture). */
  image: string;
  /** Pixel size of `image`; picks are stored in this space, origin top-left. */
  imageWidth: number;
  imageHeight: number;
  closesAt: string;
  live: boolean;
  tone: FieldTone;
  word: string;
  /** First uploaded (storage-hosted) prize photo, if any. */
  photo?: string;
};

export async function playRows(): Promise<PlayRow[]> {
  const { prizes, competitions } = await catalogue();
  return competitions.flatMap((c) => {
    const p = prizes.find((x) => x.slug === c.prizeSlug);
    if (!p) return [];
    const f = prizeField(p.slug, p);
    return [{
      slug: c.slug,
      number: c.number,
      prizeSlug: p.slug,
      prizeName: `${p.brand} ${p.model}`,
      kind: p.bodyType,
      category: p.category,
      priceCents: c.ticketPriceCents,
      valueCents: p.rrpCents,
      image: c.gameImage ?? p.image,
      imageWidth: c.gameImage ? c.imageWidth : 3200,
      imageHeight: c.gameImage ? c.imageHeight : 2133,
      closesAt: c.closesAt,
      live: c.status === "live",
      tone: f.tone,
      word: f.word,
      photo: uploadedImages(p.images)[0],
    }];
  });
}

/** Ticket price in cents for every competition, keyed by competition slug. */
export async function priceMap(): Promise<Record<string, number>> {
  return Object.fromEntries((await catalogue()).competitions.map((c) => [c.slug, c.ticketPriceCents]));
}

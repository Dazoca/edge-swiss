import { catalogue } from "./index";
import type { DiscountTier } from "@/lib/discount";
import { prizeField, uploadedImages } from "@/lib/brand";
import { isStudioPrize } from "@/lib/studio";
import { leadFirst } from "@/lib/home-prizes";
import type { FieldTone } from "@/components/motion/PrizeField";

/**
 * One row per prize on offer in the active period, for the basket and the game (safe to pass to client
 * components). `slug` is the prize slug: every basket line and pick is tied to that prize.
 */
export type PlayRow = {
  slug: string;
  /** prizes.id, stored on each ticket (database only). */
  prizeId?: string;
  periodSlug: string;
  number: string;
  prizeSlug: string;
  prizeName: string;
  kind: string;
  category: string;
  priceCents: number;
  valueCents: number;
  /** The period's game image (shared by every prize in the period), else the prize photo (legacy fixture). */
  image: string;
  /** Pixel size of `image`; picks are stored in this space, origin top-left. */
  imageWidth: number;
  imageHeight: number;
  /** Optional mobile focus point in master px. */
  mobileFocus: { x: number; y: number } | null;
  closesAt: string;
  live: boolean;
  tone: FieldTone;
  word: string;
  /** First uploaded (storage-hosted) prize photo, if any. */
  photo?: string;
  /** Second prize photo, shown on card hover. */
  photo2?: string;
};

export async function playRows(): Promise<PlayRow[]> {
  const { prizes, offers } = await catalogue();
  return leadFirst(offers.flatMap((c) => {
    const p = prizes.find((x) => x.slug === c.prizeSlug);
    if (!p) return [];
    // Studio-hero rule: only prizes shot on seamless are shown on the live site.
    if (!isStudioPrize(uploadedImages(p.images)[0])) return [];
    const f = prizeField(p.slug, p);
    return [{
      slug: c.slug,
      prizeId: c.prizeId,
      periodSlug: c.periodSlug,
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
      mobileFocus: c.gameImage ? c.mobileFocus ?? null : null,
      closesAt: c.closesAt,
      live: c.status === "live",
      tone: f.tone,
      word: f.word,
      photo: uploadedImages(p.images)[0],
      photo2: uploadedImages(p.images)[1],
    }];
  }));
}

/** Ticket price in cents for every prize in the active period, keyed by prize slug. */
export async function priceMap(): Promise<Record<string, number>> {
  return Object.fromEntries((await catalogue()).offers.map((c) => [c.slug, c.ticketPriceCents]));
}

/** Bulk discount tiers of the active period (empty when none is live). */
export async function discountTiers(): Promise<DiscountTier[]> {
  return (await catalogue()).period?.discountTiers ?? [];
}

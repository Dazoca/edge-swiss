import type { DiscountTier } from "@/lib/discount";
export type PrizeCategory =
  | "car"
  | "gold"
  | "tech"
  | "travel"
  | "watch"
  | "art"
  | "cash"
  | "luxury";

export type Prize = {
  slug: string;
  brand: string;
  model: string;
  bodyType: string;
  category: PrizeCategory;
  rrpCents: number;
  cashAlternativeCents: number;
  cashAlternativePct: number;
  description: string;
  image: string;
  /** All prize photos — first is the hero. Populated from Supabase storage. */
  images?: string[];
  /** Poster word and colour field override (admin copy). Falls back to lib/brand. */
  fieldWord?: string;
  fieldTone?: "cobalt" | "lilac" | "ink" | "lime" | "signal";
};

/**
 * A competition PERIOD. Exactly one period is live at a time (set in admin). It owns the single
 * spot-the-ball game image, the judging, the result and the winner. All prizes on offer live under it.
 */
export type Period = {
  slug: string;
  number: string;
  title: string;
  lane: "skill" | "promo";
  status: "draft" | "scheduled" | "live" | "closed" | "judging" | "verifying" | "published" | "cancelled";
  opensAt: string;
  closesAt: string;
  gameType: string;
  rulesVersion: string;
  /** Period-wide cap on paid tickets per person (across all its prizes). */
  maxPaidTicketsPerPerson: number;
  /** Bulk discount tiers (on total tickets per order). */
  discountTiers?: DiscountTier[];
  ticketsSold: number;
  imageWidth: number;
  imageHeight: number;
  /** Public URL of the period's ball-removed game image (game_images), when one is uploaded. */
  gameImage?: string;
  /** Admin-set point (master px) the mobile portrait window opens on. */
  mobileFocus?: { x: number; y: number } | null;
};

/**
 * One prize on offer in the active period. A ticket is bought against exactly one offer, at its price,
 * and carries a pick on the period's game image. `slug` is the prize slug (the basket and URL key).
 */
export type Offer = {
  slug: string;
  prizeSlug: string;
  /** prizes.id (database only; fixtures have none). */
  prizeId?: string;
  periodSlug: string;
  number: string;
  status: Period["status"];
  ticketPriceCents: number;
  maxPaidTicketsPerPerson: number;
  opensAt: string;
  closesAt: string;
  /** Tickets sold for this prize in the period. */
  ticketsSold: number;
  imageWidth: number;
  imageHeight: number;
  gameImage?: string;
  mobileFocus?: { x: number; y: number } | null;
};

export type TicketRow = {
  number: string;
  competitionSlug: string;
  prizeSlug: string;
  pickX: number;
  pickY: number;
  lockedAt: string;
};

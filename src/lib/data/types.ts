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

export type Competition = {
  slug: string;
  number: string;
  lane: "skill" | "promo";
  status: "draft" | "scheduled" | "live" | "closed" | "judging" | "verifying" | "published" | "cancelled";
  prizeSlug: string;
  ticketPriceCents: number;
  maxPaidTicketsPerPerson: number;
  opensAt: string;
  closesAt: string;
  gameType: string;
  rulesVersion: string;
  ticketsSold: number;
  imageWidth: number;
  imageHeight: number;
  /** Public URL of the ball-removed game image (game_images), when one is uploaded. */
  gameImage?: string;
};

export type TicketRow = {
  number: string;
  competitionSlug: string;
  pickX: number;
  pickY: number;
  lockedAt: string;
};

export type Prize = {
  slug: string;
  brand: string;
  model: string;
  bodyType: string;
  rrpCents: number;
  cashAlternativeCents: number;
  cashAlternativePct: number;
  description: string;
  image: string;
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
};

export type TicketRow = {
  number: string;
  competitionSlug: string;
  pickX: number;
  pickY: number;
  lockedAt: string;
};

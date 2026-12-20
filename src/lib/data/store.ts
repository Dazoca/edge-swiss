import type { Competition, Prize, TicketRow } from "./types";

/**
 * Seed fixtures. The same data the SQL seed writes to Postgres, kept here so the
 * site renders when DATABASE_URL is absent (preview/first run).
 */
export const PRIZES: Prize[] = [
  {
    slug: "vw-polo-gti",
    brand: "Volkswagen",
    model: "Polo GTI",
    bodyType: "Hatchback",
    rrpCents: 30_000_000,
    cashAlternativeCents: 24_000_000,
    cashAlternativePct: 80,
    description:
      "The 2.0 TSI. 147 kW, six-speed DSG, 18-inch alloys. One winner takes the keys or the cash.",
    image: "/prizes/polo-gti.jpg",
  },
  {
    slug: "toyota-hilux-legend",
    brand: "Toyota",
    model: "Hilux 2.8 GD-6 Legend",
    bodyType: "Bakkie",
    rrpCents: 22_000_000,
    cashAlternativeCents: 17_600_000,
    cashAlternativePct: 80,
    description:
      "Double cab, four-wheel drive, 150 kW. Built for the long road and the short list.",
    image: "/prizes/hilux.jpg",
  },
  {
    slug: "mini-cooper-s",
    brand: "MINI",
    model: "Cooper S",
    bodyType: "Hatchback",
    rrpCents: 18_000_000,
    cashAlternativeCents: 14_400_000,
    cashAlternativePct: 80,
    description: "Two-litre turbo, six-speed manual, go-kart handling. Small car, big point.",
    image: "/prizes/cooper.jpg",
  },
];

export const COMPETITIONS: Competition[] = [
  {
    slug: "polo-gti-n042",
    number: "N°042",
    lane: "skill",
    status: "live",
    prizeSlug: "vw-polo-gti",
    ticketPriceCents: 2_000,
    maxPaidTicketsPerPerson: 100,
    opensAt: "2026-12-01T08:00:00+02:00",
    closesAt: "2027-01-15T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 1_284,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "hilux-legend-n043",
    number: "N°043",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "toyota-hilux-legend",
    ticketPriceCents: 1_500,
    maxPaidTicketsPerPerson: 100,
    opensAt: "2027-01-16T08:00:00+02:00",
    closesAt: "2027-02-28T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "cooper-s-n044",
    number: "N°044",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "mini-cooper-s",
    ticketPriceCents: 1_000,
    maxPaidTicketsPerPerson: 100,
    opensAt: "2027-03-01T08:00:00+02:00",
    closesAt: "2027-04-15T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
];

export const RECENT_RESULT = {
  competition: "N°041 · Volkswagen Golf R",
  published: "2026-11-30",
  winner: "Ticket N°000418",
  distancePx: 3.2,
  ticketsJudged: 1_902,
  players: 41,
  judges: 5,
  tieBreak: "None",
  ledgerHeadHash: "9f2c4b1a7e6d05c8b3a1f4e7d2c9b6a0f8e5d3c1b7a9f2e4d6c8b0a3f5e7d9c1",
};

export const TICKETS_SEED: TicketRow[] = [];

/**
 * Winner testimonials.
 * CONTENT TODO: replace photo (null) with "/winners/name.jpg" once handover shoot done.
 * Update name from placeholder once publicity consent is signed.
 */
export const WINNER_TESTIMONIALS: {
  id: string;
  name: string;
  location: string;
  competition: string;
  prize: string;
  quote: string;
  photo: string | null;
  distancePx: number;
}[] = [
  {
    id: "w001",
    name: "Sibusiso M.",
    location: "Johannesburg, GP",
    competition: "N°038 · Toyota Hilux Legend",
    prize: "Toyota Hilux 2.8 GD-6 Legend",
    quote: "I honestly didn't think I'd win. I spent 20 minutes studying that photo. When I got the call I thought it was a scam.",
    photo: null,
    distancePx: 3.2,
  },
  {
    id: "w002",
    name: "Lerato K.",
    location: "Cape Town, WC",
    competition: "N°035 · VW Polo GTI",
    prize: "Volkswagen Polo GTI",
    quote: "The cash alternative. Best decision I ever made. The whole process was clear — I knew exactly what I was entering.",
    photo: null,
    distancePx: 7.1,
  },
];

/**
 * Trust stats shown on the homepage TrustBar.
 * Update as real numbers come in.
 */
export const TRUST_STATS = {
  competitionsCompleted: 41,
  ticketsJudged: 68_432,
  judgeCount: 5,
  attorneyOversight: true,
  paymentMethods: ["Visa", "Mastercard", "Instant EFT", "Capitec Pay"],
};

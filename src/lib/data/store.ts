import type { Competition, Prize, TicketRow } from "./types";

/**
 * Seed fixtures. The same data the SQL seed writes to Postgres, kept here so the
 * site renders when DATABASE_URL is absent (preview/first run).
 */
export const PRIZES: Prize[] = [

  // ── Cars ──────────────────────────────────────────────────────────
  {
    slug: "vw-polo-gti",
    brand: "Volkswagen",
    model: "Polo GTI",
    bodyType: "Hatchback",
    category: "car",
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
    category: "car",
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
    category: "car",
    rrpCents: 18_000_000,
    cashAlternativeCents: 14_400_000,
    cashAlternativePct: 80,
    description: "Two-litre turbo, six-speed manual, go-kart handling. Small car, big point.",
    image: "/prizes/cooper.jpg",
  },
  {
    slug: "mercedes-c200-amg",
    brand: "Mercedes-Benz",
    model: "C 200 AMG Line",
    bodyType: "Saloon",
    category: "car",
    rrpCents: 85_000_000,
    cashAlternativeCents: 68_000_000,
    cashAlternativePct: 80,
    description:
      "204 hp turbocharged inline-four, 9G-TRONIC automatic. AMG Line exterior, Burmester sound system. The long game.",
    image: "/prizes/mercedes-c200.jpg",
  },

  // ── Gold ──────────────────────────────────────────────────────────
  {
    slug: "gold-krugerrand-10oz",
    brand: "South African Mint",
    model: "10 oz Krugerrand",
    bodyType: "Gold coin",
    category: "gold",
    rrpCents: 50_000_000,
    cashAlternativeCents: 40_000_000,
    cashAlternativePct: 80,
    description:
      "Ten troy ounces of 22-carat gold. The Krugerrand — South Africa's most recognised bullion coin. Delivered insured, assay-certified.",
    image: "/prizes/krugerrand-10oz.jpg",
  },
  {
    slug: "gold-bar-100g",
    brand: "Rand Refinery",
    model: "100 g Gold Bar",
    bodyType: "Gold bar",
    category: "gold",
    rrpCents: 15_000_000,
    cashAlternativeCents: 12_000_000,
    cashAlternativePct: 80,
    description:
      "100 grams of 99.99% pure gold, cast and stamped at the Rand Refinery. Delivered with certificate of authenticity.",
    image: "/prizes/gold-bar-100g.jpg",
  },

  // ── Tech ──────────────────────────────────────────────────────────
  {
    slug: "apple-setup-pro",
    brand: "Apple",
    model: "Pro Setup",
    bodyType: "Tech bundle",
    category: "tech",
    rrpCents: 12_000_000,
    cashAlternativeCents: 9_600_000,
    cashAlternativePct: 80,
    description:
      "MacBook Pro 16\" M4, iPad Pro 13\" M4, iPhone 16 Pro, AirPods Pro 2. The full stack. Ready to go.",
    image: "/prizes/apple-pro-setup.jpg",
  },
  {
    slug: "sony-home-cinema",
    brand: "Sony",
    model: "Bravia Theatre Bundle",
    bodyType: "Home cinema",
    category: "tech",
    rrpCents: 8_000_000,
    cashAlternativeCents: 6_400_000,
    cashAlternativePct: 80,
    description:
      "85\" Bravia XR OLED, HT-A9 spatial sound system, PS5 Slim. One room. One winner.",
    image: "/prizes/sony-cinema.jpg",
  },

  // ── Travel ────────────────────────────────────────────────────────
  {
    slug: "maldives-7-nights",
    brand: "Velaa Private Island",
    model: "7-Night Maldives",
    bodyType: "Travel getaway",
    category: "travel",
    rrpCents: 25_000_000,
    cashAlternativeCents: 20_000_000,
    cashAlternativePct: 80,
    description:
      "Seven nights for two at Velaa Private Island, Maldives. Overwater villa, all-inclusive, return flights from Johannesburg. Travel within 24 months.",
    image: "/prizes/maldives-velaa.jpg",
  },
  {
    slug: "cape-winelands-weekend",
    brand: "La Residence",
    model: "Franschhoek Weekend",
    bodyType: "Local getaway",
    category: "travel",
    rrpCents: 6_000_000,
    cashAlternativeCents: 4_800_000,
    cashAlternativePct: 80,
    description:
      "Three nights for two at La Residence, Franschhoek. Full board, wine pairing dinner, spa treatment. Travel within 12 months.",
    image: "/prizes/la-residence.jpg",
  },

  // ── Watch ─────────────────────────────────────────────────────────
  {
    slug: "rolex-submariner-date",
    brand: "Rolex",
    model: "Submariner Date",
    bodyType: "Watch",
    category: "watch",
    rrpCents: 25_000_000,
    cashAlternativeCents: 20_000_000,
    cashAlternativePct: 80,
    description:
      "41 mm, Oystersteel, black dial and bezel. Calibre 3235. Waterproof to 300 m. Supplied with full Rolex papers and box.",
    image: "/prizes/rolex-submariner.jpg",
  },

  // ── Art ───────────────────────────────────────────────────────────
  {
    slug: "south-african-art-collection",
    brand: "Strauss & Co",
    model: "Curated SA Art Collection",
    bodyType: "Artwork",
    category: "art",
    rrpCents: 20_000_000,
    cashAlternativeCents: 16_000_000,
    cashAlternativePct: 80,
    description:
      "A curated collection of three original works by established South African artists, selected by Strauss & Co. Delivered framed, with provenance documentation.",
    image: "/prizes/sa-art-collection.jpg",
  },

  // ── Cash ──────────────────────────────────────────────────────────
  {
    slug: "cash-r100k",
    brand: "Edge Swiss",
    model: "R100,000 Cash",
    bodyType: "Cash prize",
    category: "cash",
    rrpCents: 10_000_000,
    cashAlternativeCents: 10_000_000,
    cashAlternativePct: 100,
    description:
      "R100,000 paid directly into your verified bank account. No car. No keys. Just cash. Verified within 7 days of winning.",
    image: "/prizes/cash-100k.jpg",
  },

  // ── Luxury ────────────────────────────────────────────────────────
  {
    slug: "louis-vuitton-wardrobe",
    brand: "Louis Vuitton",
    model: "Signature Wardrobe",
    bodyType: "Luxury fashion",
    category: "luxury",
    rrpCents: 15_000_000,
    cashAlternativeCents: 12_000_000,
    cashAlternativePct: 80,
    description:
      "A personal styling session at Louis Vuitton Sandton City, followed by R150,000 to spend in-store across ready-to-wear, leather goods and accessories.",
    image: "/prizes/lv-wardrobe.jpg",
  },
];

export const COMPETITIONS: Competition[] = [

  // ── Live ──────────────────────────────────────────────────────────
  {
    slug: "polo-gti-n042",
    number: "N°042",
    lane: "skill",
    status: "live",
    prizeSlug: "vw-polo-gti",
    ticketPriceCents: 2_000,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2026-12-01T08:00:00+02:00",
    closesAt: "2027-01-15T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 1_284,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "krugerrand-10oz-n045",
    number: "N°045",
    lane: "skill",
    status: "live",
    prizeSlug: "gold-krugerrand-10oz",
    ticketPriceCents: 2_500,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2026-12-10T08:00:00+02:00",
    closesAt: "2027-01-31T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 892,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "apple-pro-setup-n046",
    number: "N°046",
    lane: "skill",
    status: "live",
    prizeSlug: "apple-setup-pro",
    ticketPriceCents: 1_000,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2026-12-15T08:00:00+02:00",
    closesAt: "2027-01-20T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 2_103,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "rolex-submariner-n047",
    number: "N°047",
    lane: "skill",
    status: "live",
    prizeSlug: "rolex-submariner-date",
    ticketPriceCents: 1_500,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2026-12-20T08:00:00+02:00",
    closesAt: "2027-02-14T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 441,
    imageWidth: 3200,
    imageHeight: 2133,
  },

  // ── Scheduled ──────────────────────────────────────────────────
  {
    slug: "hilux-legend-n043",
    number: "N°043",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "toyota-hilux-legend",
    ticketPriceCents: 1_500,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-01-16T08:00:00+02:00",
    closesAt: "2027-02-28T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "maldives-n048",
    number: "N°048",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "maldives-7-nights",
    ticketPriceCents: 1_500,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-02-01T08:00:00+02:00",
    closesAt: "2027-03-15T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "mercedes-c200-n049",
    number: "N°049",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "mercedes-c200-amg",
    ticketPriceCents: 3_000,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-02-15T08:00:00+02:00",
    closesAt: "2027-04-01T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "lv-wardrobe-n050",
    number: "N°050",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "louis-vuitton-wardrobe",
    ticketPriceCents: 1_000,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-03-01T08:00:00+02:00",
    closesAt: "2027-04-15T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "gold-bar-100g-n051",
    number: "N°051",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "gold-bar-100g",
    ticketPriceCents: 1_000,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-03-15T08:00:00+02:00",
    closesAt: "2027-04-30T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "sony-cinema-n052",
    number: "N°052",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "sony-home-cinema",
    ticketPriceCents: 500,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-04-01T08:00:00+02:00",
    closesAt: "2027-05-15T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "cash-100k-n053",
    number: "N°053",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "cash-r100k",
    ticketPriceCents: 500,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-04-15T08:00:00+02:00",
    closesAt: "2027-05-31T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "sa-art-n054",
    number: "N°054",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "south-african-art-collection",
    ticketPriceCents: 1_000,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-05-01T08:00:00+02:00",
    closesAt: "2027-06-15T18:00:00+02:00",
    gameType: "spot_the_ball",
    rulesVersion: "v1",
    ticketsSold: 0,
    imageWidth: 3200,
    imageHeight: 2133,
  },
  {
    slug: "cape-winelands-n055",
    number: "N°055",
    lane: "skill",
    status: "scheduled",
    prizeSlug: "cape-winelands-weekend",
    ticketPriceCents: 500,
    maxPaidTicketsPerPerson: 999,
    opensAt: "2027-05-15T08:00:00+02:00",
    closesAt: "2027-06-30T18:00:00+02:00",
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
    maxPaidTicketsPerPerson: 999,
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
  judgesPosition: { x: 1837, y: 851 },
  winningPick: { x: 1840, y: 852 },
  samplePick: { x: 1606, y: 1013 },
  samplePickDistancePx: 282.1,
  consensus: "Median",
  prizeTaken: "Car",
  imageHash: "4c1e…a97d",
  ranking: [
    { ticket: "N°000418", distancePx: 3.2 },
    { ticket: "N°001377", distancePx: 4.1 },
    { ticket: "N°000092", distancePx: 6.7 },
    { ticket: "N°001640", distancePx: 7.3 },
    { ticket: "N°000805", distancePx: 9.0 },
  ],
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

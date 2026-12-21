import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  bigint,
  boolean,
  jsonb,
  decimal,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

/** Users: one person, one account. SA ID stored hashed (+ encrypted copy) — never raw. */
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    phone: text("phone").unique(),
    firstName: text("first_name").notNull().default(""),
    lastName: text("last_name").notNull().default(""),
    saIdHash: text("sa_id_hash").unique(),
    saIdEncrypted: text("sa_id_encrypted"),
    dateOfBirth: text("date_of_birth"),
    isExcluded: boolean("is_excluded").notNull().default(false),
    roles: jsonb("roles").$type<string[]>().notNull().default([]),
    instagramUserId: text("instagram_user_id").unique(),
    instagramHandle: text("instagram_handle"),
    referralCode: text("referral_code").unique(),
    referredByUserId: uuid("referred_by_user_id"),
    marketingConsentAt: timestamp("marketing_consent_at", { withTimezone: true }),
    publicityConsent: text("publicity_consent").notNull().default("undecided"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ emailIdx: uniqueIndex("users_email_idx").on(t.email) }),
);

export const verifications = pgTable("verifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  type: text("type").notNull(),
  status: text("status").notNull().default("pending"),
  evidencePath: text("evidence_path"),
  reviewedBy: uuid("reviewed_by"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const prizes = pgTable("prizes", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  bodyType: text("body_type"),
  category: text("category").notNull().default("car"),
  rrpCents: bigint("rrp_cents", { mode: "number" }).notNull(),
  cashAlternativeCents: bigint("cash_alternative_cents", { mode: "number" }).notNull(),
  cashAlternativePct: integer("cash_alternative_pct").notNull().default(80),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  description: text("description").notNull().default(""),
});

/** A competition PERIOD: one live at a time; one game image, judging, result and winner. */
export const competitions = pgTable("competitions", {
  id: uuid("id").primaryKey().defaultRandom(),
  number: text("number").notNull().unique(),
  slug: text("slug").notNull().unique(),
  lane: text("lane").notNull().default("skill"),
  status: text("status").notNull().default("draft"),
  opensAt: timestamp("opens_at", { withTimezone: true }).notNull(),
  closesAt: timestamp("closes_at", { withTimezone: true }).notNull(),
  /** Legacy, unused: prices are per prize in competition_prizes. */
  ticketPriceCents: bigint("ticket_price_cents", { mode: "number" }),
  maxPaidTicketsPerPerson: integer("max_paid_tickets_per_person").notNull().default(100),
  maxFreeTicketsPerPerson: integer("max_free_tickets_per_person").notNull().default(0),
  gameType: text("game_type").notNull().default("spot_the_ball"),
  rulesVersion: text("rules_version").notNull().default("v1"),
  createdBy: uuid("created_by"),
});

export const competitionPrizes = pgTable("competition_prizes", {
  id: uuid("id").primaryKey().defaultRandom(),
  competitionId: uuid("competition_id").notNull().references(() => competitions.id),
  prizeId: uuid("prize_id").notNull().references(() => prizes.id),
  ticketPriceCents: bigint("ticket_price_cents", { mode: "number" }).notNull(),
  maxPaidTicketsPerPerson: integer("max_paid_tickets_per_person"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const gameImages = pgTable("game_images", {
  id: uuid("id").primaryKey().defaultRandom(),
  competitionId: uuid("competition_id").notNull().references(() => competitions.id),
  publicImagePath: text("public_image_path").notNull(),
  answerImagePath: text("answer_image_path"),
  widthPx: integer("width_px").notNull(),
  heightPx: integer("height_px").notNull(),
  sha256Public: text("sha256_public"),
  sha256Answer: text("sha256_answer"),
  judgesX: integer("judges_x"),
  judgesY: integer("judges_y"),
});

export const cartItems = pgTable("cart_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  competitionId: uuid("competition_id").notNull().references(() => competitions.id),
  prizeId: uuid("prize_id").notNull().references(() => prizes.id),
  pickX: integer("pick_x").notNull(),
  pickY: integer("pick_y").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  competitionId: uuid("competition_id").notNull().references(() => competitions.id),
  status: text("status").notNull().default("pending"),
  subtotalCents: bigint("subtotal_cents", { mode: "number" }).notNull().default(0),
  creditAppliedCents: bigint("credit_applied_cents", { mode: "number" }).notNull().default(0),
  totalCents: bigint("total_cents", { mode: "number" }).notNull().default(0),
  provider: text("provider").notNull().default("payfast"),
  providerRef: text("provider_ref"),
  idempotencyKey: text("idempotency_key").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
});

/** Append-only entry ledger. row_hash = sha256(prev_hash || canonical_json(ticket fields)). */
export const tickets = pgTable(
  "tickets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    number: text("number").notNull(),
    competitionId: uuid("competition_id").notNull().references(() => competitions.id),
    prizeId: uuid("prize_id").notNull().references(() => prizes.id),
    userId: uuid("user_id").notNull().references(() => users.id),
    orderId: uuid("order_id").references(() => orders.id),
    pickX: integer("pick_x").notNull(),
    pickY: integer("pick_y").notNull(),
    lockedAt: timestamp("locked_at", { withTimezone: true }).notNull().defaultNow(),
    prevHash: text("prev_hash").notNull(),
    rowHash: text("row_hash").notNull(),
    voided: boolean("voided").notNull().default(false),
    voidReason: text("void_reason"),
  },
  (t) => ({ competitionIdx: index("tickets_competition_idx").on(t.competitionId) }),
);

export const creditLedger = pgTable("credit_ledger", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id),
  amountCents: bigint("amount_cents", { mode: "number" }).notNull(),
  reason: text("reason").notNull(),
  refId: text("ref_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const judgeMarks = pgTable("judge_marks", {
  id: uuid("id").primaryKey().defaultRandom(),
  competitionId: uuid("competition_id").notNull().references(() => competitions.id),
  judgeUserId: uuid("judge_user_id"), // TODO(auth): link to the judge's user once judges sign in
  judgeSlot: integer("judge_slot"), // 1-5, unique per competition (smallint in DB)
  judgeName: text("judge_name"),
  x: integer("x").notNull(),
  y: integer("y").notNull(),
  markedAt: timestamp("marked_at", { withTimezone: true }).notNull().defaultNow(),
  notes: text("notes"),
});

export const results = pgTable("results", {
  id: uuid("id").primaryKey().defaultRandom(),
  competitionId: uuid("competition_id").notNull().references(() => competitions.id),
  winningTicketId: uuid("winning_ticket_id").references(() => tickets.id),
  /** The prize won: the winning ticket's prize. */
  prizeId: uuid("prize_id").references(() => prizes.id),
  distancePx: decimal("distance_px", { precision: 12, scale: 4 }),
  tieBreakStage: text("tie_break_stage").notNull().default("none"),
  ledgerHeadHash: text("ledger_head_hash"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  status: text("status").notNull().default("provisional"), // provisional | confirmed; unique per competition
  judgedX: decimal("judged_x", { precision: 12, scale: 4 }),
  judgedY: decimal("judged_y", { precision: 12, scale: 4 }),
  ticketCount: integer("ticket_count"),
  ranking: jsonb("ranking"),
  computedAt: timestamp("computed_at", { withTimezone: true }),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  confirmedBy: text("confirmed_by"),
  rankingSnapshotPath: text("ranking_snapshot_path"),
  rankingSha256: text("ranking_sha256"),
});

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorUserId: uuid("actor_user_id"),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  before: jsonb("before"),
  after: jsonb("after"),
  ip: text("ip"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

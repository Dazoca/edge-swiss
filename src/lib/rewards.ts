/**
 * Rewards maths. The database (supabase/migrations/20261223_rewards.sql) is authoritative; this module mirrors it
 * for display (basket preview, /account, admin) and is unit tested in rewards.test.ts. Keep the two in sync.
 *
 * Accuracy % = max(0, 1 − distance / accuracyReferencePx). Distance is measured in master pixels
 * (3200×2133, see src/lib/stb/coords.ts). The default reference is 800px (a quarter of the master width):
 * 10px off → 98.8%, 50px → 93.8%, 200px → 75%, 800px+ → 0%.
 */
export type AccuracyTier = { maxPx: number; points: number };
export type StreakTier = { minStreak: number; points: number };

export type RewardsSettings = {
  enabled: boolean;
  pointValueCents: number;
  playCentsPerPoint: number;
  accuracyTiers: AccuracyTier[];
  accuracyReferencePx: number;
  referralReferrerPoints: number;
  referralReferredPoints: number;
  streakTiers: StreakTier[];
  redeemMaxPercent: number;
  expiryMonths: number;
  showRank: boolean;
  /** Game layer (free play). Daily points go through the ledger, once per SAST day, server-enforced. */
  dailyPointsEnabled: boolean;
  dailyPoints: number;
  practiceXpDailyCap: number;
  levelTiers: { name: string; minXp: number }[];
};

export const DEFAULT_REWARDS: RewardsSettings = {
  enabled: true,
  pointValueCents: 10,
  playCentsPerPoint: 200,
  accuracyTiers: [
    { maxPx: 10, points: 100 },
    { maxPx: 25, points: 50 },
    { maxPx: 50, points: 20 },
    { maxPx: 100, points: 5 },
  ],
  accuracyReferencePx: 800,
  referralReferrerPoints: 200,
  referralReferredPoints: 100,
  streakTiers: [
    { minStreak: 2, points: 20 },
    { minStreak: 3, points: 50 },
    { minStreak: 5, points: 100 },
  ],
  redeemMaxPercent: 50,
  expiryMonths: 12,
  showRank: true,
  dailyPointsEnabled: true,
  dailyPoints: 5,
  practiceXpDailyCap: 5,
  levelTiers: [
    { name: "Rookie", minXp: 0 },
    { name: "Marksman", minXp: 150 },
    { name: "Sharpshooter", minXp: 500 },
    { name: "Elite", minXp: 1200 },
  ],
};

/** rewards_settings row (snake_case, from DB or my_rewards().settings) → RewardsSettings */
export function fromDb(r: Record<string, unknown> | null | undefined): RewardsSettings {
  if (!r) return DEFAULT_REWARDS;
  const n = (k: string, d: number) => (typeof r[k] === "number" ? (r[k] as number) : d);
  return {
    enabled: r.enabled !== false,
    pointValueCents: n("point_value_cents", DEFAULT_REWARDS.pointValueCents),
    playCentsPerPoint: n("play_cents_per_point", DEFAULT_REWARDS.playCentsPerPoint),
    accuracyTiers: Array.isArray(r.accuracy_tiers) ? (r.accuracy_tiers as AccuracyTier[]) : DEFAULT_REWARDS.accuracyTiers,
    accuracyReferencePx: n("accuracy_reference_px", DEFAULT_REWARDS.accuracyReferencePx),
    referralReferrerPoints: n("referral_referrer_points", DEFAULT_REWARDS.referralReferrerPoints),
    referralReferredPoints: n("referral_referred_points", DEFAULT_REWARDS.referralReferredPoints),
    streakTiers: Array.isArray(r.streak_tiers) ? (r.streak_tiers as StreakTier[]) : DEFAULT_REWARDS.streakTiers,
    redeemMaxPercent: n("redeem_max_percent", DEFAULT_REWARDS.redeemMaxPercent),
    expiryMonths: n("expiry_months", DEFAULT_REWARDS.expiryMonths),
    showRank: r.show_rank !== false,
    dailyPointsEnabled: r.daily_points_enabled !== false,
    dailyPoints: n("daily_points", DEFAULT_REWARDS.dailyPoints),
    practiceXpDailyCap: n("practice_xp_daily_cap", DEFAULT_REWARDS.practiceXpDailyCap),
    levelTiers: Array.isArray(r.level_tiers) ? (r.level_tiers as { name: string; minXp: number }[]) : DEFAULT_REWARDS.levelTiers,
  };
}

export function toDb(s: RewardsSettings) {
  return {
    enabled: s.enabled,
    point_value_cents: s.pointValueCents,
    play_cents_per_point: s.playCentsPerPoint,
    accuracy_tiers: [...s.accuracyTiers].sort((a, b) => a.maxPx - b.maxPx),
    accuracy_reference_px: s.accuracyReferencePx,
    referral_referrer_points: s.referralReferrerPoints,
    referral_referred_points: s.referralReferredPoints,
    streak_tiers: [...s.streakTiers].sort((a, b) => a.minStreak - b.minStreak),
    redeem_max_percent: s.redeemMaxPercent,
    expiry_months: s.expiryMonths,
    show_rank: s.showRank,
    daily_points_enabled: s.dailyPointsEnabled,
    daily_points: s.dailyPoints,
    practice_xp_daily_cap: s.practiceXpDailyCap,
    level_tiers: [...s.levelTiers].sort((a, b) => a.minXp - b.minXp),
  };
}

/** Validation for the admin editor (server re-checks with the DB constraints). Returns an error message or null. */
export function validateSettings(s: RewardsSettings): string | null {
  const int = (v: number) => Number.isInteger(v);
  if (!int(s.pointValueCents) || s.pointValueCents < 1) return "Point value must be at least 1 cent.";
  if (!int(s.playCentsPerPoint) || s.playCentsPerPoint < 1) return "Play rate must be a positive number of cents.";
  if (!int(s.redeemMaxPercent) || s.redeemMaxPercent < 0 || s.redeemMaxPercent > 100) return "Redeem cap must be 0–100%.";
  if (!int(s.expiryMonths) || s.expiryMonths < 1 || s.expiryMonths > 120) return "Expiry must be 1–120 months.";
  if (!int(s.accuracyReferencePx) || s.accuracyReferencePx < 1) return "Accuracy reference must be a positive pixel count.";
  if (s.referralReferrerPoints < 0 || s.referralReferredPoints < 0) return "Referral points can't be negative.";
  if (s.accuracyTiers.some((t) => !(t.maxPx > 0) || !int(t.points) || t.points < 0)) return "Accuracy tiers need a distance > 0 and whole points.";
  if (s.streakTiers.some((t) => !int(t.minStreak) || t.minStreak < 1 || !int(t.points) || t.points < 0)) return "Streak tiers need a streak ≥ 1 and whole points.";
  if (!int(s.dailyPoints) || s.dailyPoints < 0 || s.dailyPoints > 100) return "Daily points must be 0–100.";
  if (!int(s.practiceXpDailyCap) || s.practiceXpDailyCap < 0 || s.practiceXpDailyCap > 50) return "Practice XP cap must be 0–50 a day.";
  if (s.levelTiers.some((t, i) => !t.name?.trim() || !int(t.minXp) || t.minXp < 0 || (i > 0 && t.minXp <= s.levelTiers[i - 1].minXp))) return "Level thresholds must be whole numbers, rising from Rookie.";
  return null;
}

/** Playing: whole points per paid cents (1 pt per R2 by default). Only for PAID orders. */
export function playPoints(paidCents: number, s: Pick<RewardsSettings, "playCentsPerPoint">): number {
  if (paidCents <= 0) return 0;
  return Math.floor(paidCents / s.playCentsPerPoint);
}

export { distance } from "@/lib/stb/coords";

/** Smallest tier whose maxPx covers the distance. */
export function accuracyPoints(distancePx: number, tiers: AccuracyTier[]): number {
  const t = [...tiers].sort((a, b) => a.maxPx - b.maxPx).find((t) => distancePx <= t.maxPx);
  return t ? t.points : 0;
}

export function accuracyPercent(distancePx: number, referencePx: number): number {
  return Math.max(0, 1 - distancePx / referencePx) * 100;
}

export function formatPercent(p: number): string {
  return `${p.toFixed(1)}%`;
}

/** Highest tier whose minStreak ≤ streak. */
export function streakPoints(streak: number, tiers: StreakTier[]): number {
  const t = [...tiers].sort((a, b) => b.minStreak - a.minStreak).find((t) => streak >= t.minStreak);
  return t ? t.points : 0;
}

/**
 * Consecutive rounds ending at `upto` in which the member had ≥1 paid order.
 * `rounds` is in chronological order; `played` says whether that round had a paid order.
 */
export function streakAt(rounds: { id: string; played: boolean }[], upto: string): number {
  const i = rounds.findIndex((r) => r.id === upto);
  if (i < 0) return 0;
  let n = 0;
  for (let k = i; k >= 0 && rounds[k].played; k--) n++;
  return n;
}

export type Redemption = { points: number; cents: number; totalCents: number };

/**
 * Redemption cap: discount = min(balance value, redeemMaxPercent of the basket after the bulk discount),
 * in whole points, never below R0 and never more than the balance.
 */
export function redeem(balancePts: number, afterBulkCents: number, s: Pick<RewardsSettings, "pointValueCents" | "redeemMaxPercent" | "enabled">): Redemption {
  if (!s.enabled || balancePts <= 0 || afterBulkCents <= 0) return { points: 0, cents: 0, totalCents: Math.max(0, afterBulkCents) };
  const capCents = Math.floor((afterBulkCents * s.redeemMaxPercent) / 100);
  const points = Math.max(0, Math.min(Math.floor(balancePts), Math.floor(capCents / s.pointValueCents)));
  const cents = Math.min(points * s.pointValueCents, afterBulkCents);
  return { points, cents, totalCents: afterBulkCents - cents };
}

export function pointsValueCents(points: number, s: Pick<RewardsSettings, "pointValueCents">): number {
  return points * s.pointValueCents;
}

/** Normalised email used to stop "same person, different address" referrals (gmail dots and +tags). Mirrors rewards_norm_email(). */
export function normEmail(e: string): string {
  const [local0, domain0 = ""] = e.trim().toLowerCase().split("@");
  const local = local0.split("+")[0];
  if (domain0 === "gmail.com" || domain0 === "googlemail.com") return `${local.replace(/\./g, "")}@gmail.com`;
  return `${local}@${domain0}`;
}

/** Can a referral be attached (at sign-up) / credited (first paid order)? */
export function referralAllowed(p: {
  referrerId: string | null;
  referredId: string;
  referrerEmail: string;
  referredEmail: string;
  alreadyReferred?: boolean;
  referredPaidOrdersBefore?: number;
}): { ok: boolean; reason?: string } {
  if (!p.referrerId) return { ok: false, reason: "Unknown code" };
  if (p.referrerId === p.referredId) return { ok: false, reason: "Self-referral" };
  if (normEmail(p.referrerEmail) === normEmail(p.referredEmail)) return { ok: false, reason: "Same email" };
  if (p.alreadyReferred) return { ok: false, reason: "Already referred" };
  if ((p.referredPaidOrdersBefore ?? 0) > 0) return { ok: false, reason: "Already played" };
  return { ok: true };
}

export type LedgerReason =
  | "play" | "accuracy" | "referral_referrer" | "referral_referred" | "streak" | "redeem" | "redeem_reversal" | "refund_reversal" | "admin_adjust" | "expiry" | "daily";
export type LedgerRow = { delta: number; reason: LedgerReason; orderId?: string; ticketId?: string; expiresAt?: number | null };

/** Unique keys mirroring the DB partial unique indexes. null = no constraint. */
export function awardKey(r: LedgerRow & { userId?: string; competitionId?: string; relatedUserId?: string; seq?: number }): string | null {
  switch (r.reason) {
    case "play": return `play:${r.orderId}`;
    case "refund_reversal": return `refund:${r.orderId}`;
    case "accuracy": return `acc:${r.ticketId}`;
    case "referral_referrer": return `rr:${r.relatedUserId}`;
    case "referral_referred": return `rd:${r.userId}`;
    case "streak": return `st:${r.userId}:${r.competitionId}`;
    case "redeem": return `red:${r.orderId}:${r.seq ?? 1}`;
    case "redeem_reversal": return `rev:${r.orderId}:${r.seq ?? 1}`;
    default: return null;
  }
}

/** Append with double-award protection (in-memory model of the ledger). Returns false when blocked. */
export function append<T extends LedgerRow>(ledger: T[], row: T, key = awardKey(row as never)): boolean {
  if (key && ledger.some((r) => awardKey(r as never) === key)) return false;
  ledger.push(row);
  return true;
}

export function balance(ledger: LedgerRow[]): number {
  return ledger.reduce((s, r) => s + r.delta, 0);
}

/** Refund of a paid order: claw back that order's play award and return any points it redeemed. */
export function refundEntries(ledger: LedgerRow[], orderId: string): LedgerRow[] {
  const play = ledger.filter((r) => r.orderId === orderId && (r.reason === "play" || r.reason === "refund_reversal")).reduce((s, r) => s + r.delta, 0);
  const held = -ledger.filter((r) => r.orderId === orderId && (r.reason === "redeem" || r.reason === "redeem_reversal")).reduce((s, r) => s + r.delta, 0);
  const out: LedgerRow[] = [];
  if (play > 0) out.push({ delta: -play, reason: "refund_reversal", orderId });
  if (held > 0) out.push({ delta: held, reason: "redeem_reversal", orderId });
  return out;
}

/** FIFO expiry: unspent points from expired grants. Mirrors rewards_expire(). */
export function expiringAmount(ledger: LedgerRow[], now: number): number {
  const earned = (r: LedgerRow) => r.delta > 0 && r.expiresAt != null;
  const expired = ledger.filter((r) => earned(r) && (r.expiresAt as number) <= now).reduce((s, r) => s + r.delta, 0);
  const spent = -ledger.filter((r) => !earned(r)).reduce((s, r) => s + r.delta, 0);
  return Math.max(0, expired - spent);
}

export function fmtPoints(n: number): string {
  return `${new Intl.NumberFormat("en-ZA").format(n).replace(/\u00a0/g, ",")} pts`;
}

export const REASON_LABEL: Record<LedgerReason, string> = {
  play: "Played",
  accuracy: "Accuracy",
  referral_referrer: "Referral",
  referral_referred: "Welcome bonus",
  streak: "Streak bonus",
  redeem: "Used on tickets",
  redeem_reversal: "Points returned",
  refund_reversal: "Refund adjustment",
  admin_adjust: "Adjustment",
  expiry: "Expired",
  daily: "Daily challenge",
};

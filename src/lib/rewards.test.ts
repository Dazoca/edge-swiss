import { describe, expect, it } from "vitest";
import {
  DEFAULT_REWARDS as S, accuracyPercent, accuracyPoints, append, balance, expiringAmount, fromDb, normEmail, playPoints, redeem,
  referralAllowed, refundEntries, streakAt, streakPoints, toDb, validateSettings, type LedgerRow,
} from "./rewards";

describe("points calculation", () => {
  it("play: 1 pt per R2 paid, floored", () => {
    expect(playPoints(10000, S)).toBe(50);
    expect(playPoints(199, S)).toBe(0);
    expect(playPoints(4599, S)).toBe(22);
    expect(playPoints(0, S)).toBe(0);
  });
  it("accuracy tiers pick the tightest covering band", () => {
    expect(accuracyPoints(0, S.accuracyTiers)).toBe(100);
    expect(accuracyPoints(10, S.accuracyTiers)).toBe(100);
    expect(accuracyPoints(10.01, S.accuracyTiers)).toBe(50);
    expect(accuracyPoints(50, S.accuracyTiers)).toBe(20);
    expect(accuracyPoints(100, S.accuracyTiers)).toBe(5);
    expect(accuracyPoints(101, S.accuracyTiers)).toBe(0);
    expect(accuracyPoints(5, [...S.accuracyTiers].reverse())).toBe(100);
  });
  it("accuracy % against the 800px reference", () => {
    expect(accuracyPercent(0, 800)).toBe(100);
    expect(accuracyPercent(28.8, 800)).toBeCloseTo(96.4, 5);
    expect(accuracyPercent(5000, 800)).toBe(0);
  });
  it("streak tiers", () => {
    expect(streakPoints(1, S.streakTiers)).toBe(0);
    expect(streakPoints(2, S.streakTiers)).toBe(20);
    expect(streakPoints(3, S.streakTiers)).toBe(50);
    expect(streakPoints(4, S.streakTiers)).toBe(50);
    expect(streakPoints(9, S.streakTiers)).toBe(100);
    const r = [{ id: "a", played: true }, { id: "b", played: false }, { id: "c", played: true }, { id: "d", played: true }];
    expect(streakAt(r, "d")).toBe(2);
    expect(streakAt(r, "a")).toBe(1);
    expect(streakAt(r, "b")).toBe(0);
  });
  it("settings round-trip and validation", () => {
    expect(fromDb(toDb(S))).toEqual(S);
    expect(validateSettings(S)).toBeNull();
    expect(validateSettings({ ...S, redeemMaxPercent: 120 })).toMatch(/0–100/);
    expect(validateSettings({ ...S, pointValueCents: 0 })).toBeTruthy();
  });
});

describe("redemption cap", () => {
  it("caps at 50% of the basket after bulk discount", () => {
    expect(redeem(10_000, 10_000, S)).toEqual({ points: 500, cents: 5000, totalCents: 5000 });
  });
  it("never redeems more than the balance", () => {
    expect(redeem(120, 10_000, S)).toEqual({ points: 120, cents: 1200, totalCents: 8800 });
  });
  it("whole points only, rounding in the house's favour of the cap", () => {
    expect(redeem(1000, 999, S)).toEqual({ points: 49, cents: 490, totalCents: 509 });
  });
  it("never below R0, even with a 100% cap", () => {
    const r = redeem(1_000_000, 4321, { ...S, redeemMaxPercent: 100 });
    expect(r.totalCents).toBeGreaterThanOrEqual(0);
    expect(r.cents).toBeLessThanOrEqual(4321);
  });
  it("nothing when disabled, empty or no balance", () => {
    expect(redeem(500, 5000, { ...S, enabled: false }).points).toBe(0);
    expect(redeem(0, 5000, S).points).toBe(0);
    expect(redeem(-50, 5000, S).points).toBe(0);
    expect(redeem(500, 0, S).points).toBe(0);
  });
});

describe("ledger", () => {
  it("prevents double awards", () => {
    const l: (LedgerRow & { userId?: string; competitionId?: string; relatedUserId?: string })[] = [];
    expect(append(l, { delta: 50, reason: "play", orderId: "o1" })).toBe(true);
    expect(append(l, { delta: 50, reason: "play", orderId: "o1" })).toBe(false);
    expect(append(l, { delta: 100, reason: "accuracy", ticketId: "t1" })).toBe(true);
    expect(append(l, { delta: 100, reason: "accuracy", ticketId: "t1" })).toBe(false);
    expect(append(l, { delta: 200, reason: "referral_referrer", relatedUserId: "b" })).toBe(true);
    expect(append(l, { delta: 200, reason: "referral_referrer", relatedUserId: "b" })).toBe(false);
    expect(append(l, { delta: 20, reason: "streak", userId: "a", competitionId: "c1" })).toBe(true);
    expect(append(l, { delta: 20, reason: "streak", userId: "a", competitionId: "c1" })).toBe(false);
    expect(append(l, { delta: 5, reason: "admin_adjust" })).toBe(true);
    expect(append(l, { delta: 5, reason: "admin_adjust" })).toBe(true);
    expect(balance(l)).toBe(380);
  });
  it("refund reverses play and returns held points", () => {
    const l: LedgerRow[] = [
      { delta: 300, reason: "admin_adjust" },
      { delta: -100, reason: "redeem", orderId: "o1" },
      { delta: 40, reason: "play", orderId: "o1" },
      { delta: 30, reason: "play", orderId: "o2" },
    ];
    const rev = refundEntries(l, "o1");
    expect(rev).toEqual([{ delta: -40, reason: "refund_reversal", orderId: "o1" }, { delta: 100, reason: "redeem_reversal", orderId: "o1" }]);
    l.push(...rev);
    expect(balance(l)).toBe(330);
    expect(refundEntries(l, "o1")).toEqual([]); // nothing left to reverse
    expect(append(l, { delta: -40, reason: "refund_reversal", orderId: "o1" })).toBe(false);
  });
  it("FIFO expiry only removes unspent expired points", () => {
    const now = Date.now();
    const l: LedgerRow[] = [
      { delta: 300, reason: "play", expiresAt: now - 1 },
      { delta: 200, reason: "play", expiresAt: now + 1e9 },
      { delta: -100, reason: "redeem", orderId: "o" },
    ];
    expect(expiringAmount(l, now)).toBe(200);
    l.push({ delta: -200, reason: "expiry" });
    expect(expiringAmount(l, now)).toBe(0);
    expect(balance(l)).toBe(200);
  });
});

describe("referral rules", () => {
  const base = { referrerId: "a", referredId: "b", referrerEmail: "ann@x.co", referredEmail: "bob@x.co" };
  it("allows a clean referral", () => expect(referralAllowed(base).ok).toBe(true));
  it("blocks self-referral", () => expect(referralAllowed({ ...base, referredId: "a" }).ok).toBe(false));
  it("blocks same email incl. gmail dots / +tags", () => {
    expect(normEmail("A.Nn+promo@Gmail.com")).toBe("ann@gmail.com");
    expect(referralAllowed({ ...base, referrerEmail: "a.nn@gmail.com", referredEmail: "ann+2@googlemail.com" }).ok).toBe(false);
    expect(referralAllowed({ ...base, referredEmail: "ANN+x@x.co" }).ok).toBe(false);
  });
  it("one referral per referred user, only before they've played", () => {
    expect(referralAllowed({ ...base, alreadyReferred: true }).ok).toBe(false);
    expect(referralAllowed({ ...base, referredPaidOrdersBefore: 1 }).ok).toBe(false);
    expect(referralAllowed({ ...base, referrerId: null }).ok).toBe(false);
  });
});

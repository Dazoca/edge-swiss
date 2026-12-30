import { describe, expect, it } from "vitest";
import { columnFloor, milestone, overallAccuracy, playWeek, pointsHistory, ringsFor } from "./account";
import type { MyRewards, RoundStat } from "./use-rewards";

const round = (o: Partial<RoundStat>): RoundStat => ({ round: "N°041", title: null, competition_id: "c1", picks: 1, judged: true, avg_distance: 20, best_distance: 20, avg_accuracy: 90, judged_picks: 1, opens: "2026-12-01", ...o });

describe("account sums", () => {
  it("weighs accuracy by judged picks and ignores rounds still waiting", () => {
    expect(overallAccuracy([])).toBeNull();
    expect(overallAccuracy([round({ judged: false, avg_accuracy: null, judged_picks: 0 })])).toBeNull();
    expect(overallAccuracy([round({ avg_accuracy: 90, judged_picks: 1 }), round({ avg_accuracy: 96, judged_picks: 2 })])).toBeCloseTo(94);
  });
  it("starts the columns below the lowest round", () => {
    expect(columnFloor([96, 91, 97])).toBe(80);
    expect(columnFloor([75, 62])).toBe(50);
    expect(columnFloor([3])).toBe(0);
    expect(columnFloor([])).toBe(0);
  });
  it("finds the next step for points", () => {
    expect(milestone(4250)).toEqual({ from: 0, to: 5000, share: 0.85 });
    expect(milestone(0).to).toBe(5000);
    expect(milestone(20000)).toEqual({ from: 20000, to: 30000, share: 0 });
  });
  it("picks rings that hold every dot", () => {
    for (const px of [5, 60, 61, 150, 399, 900]) expect(Math.max(...ringsFor([px]))).toBeGreaterThanOrEqual(px);
  });
  it("lays out Monday to Sunday", () => {
    const w = playWeek("2026-12-30", ["2026-12-28", "2026-12-20"]);
    expect(w.map((d) => d.day)).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
    expect(w.filter((d) => d.played).map((d) => d.letter)).toEqual(["M"]);
    expect(w.findIndex((d) => d.today)).toBe(2);
    expect(playWeek("2027-01-03", [])[6].today).toBe(true);
  });
  it("gathers one round's points in one line", () => {
    const l = (id: string, delta: number, reason: string, more = {}) => ({ id, delta, reason, note: null, created_at: `2026-12-0${id}`, expires_at: null, ...more });
    const h = pointsHistory({ ledger: [l("1", 50, "play", { order_id: "o1", competition_id: "c1" }), l("2", 50, "accuracy", { competition_id: "c1" }), l("3", -60, "redeem", { order_id: "o1" }), l("4", 200, "referral_referrer")], stats: { total_picks: 1, rounds_played: 1, streak: 1, rounds: [round({})] } } as unknown as MyRewards);
    expect(h.map((g) => [g.title, g.total])).toEqual([["Referral", 200], ["N°041", 40]]);
  });
});

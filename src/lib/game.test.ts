import { describe, expect, it } from "vitest";
import { canPlayDaily, computeXp, dailyIndex, dailyStreak, levelFor, normTiers, sastDay, XP } from "./game";

const base = { rounds: [], streak: 0, practiceDays: [], daily: [] };

describe("XP", () => {
  it("counts judged rounds once each with an accuracy bonus, ignoring un-judged rounds", () => {
    const x = computeXp({ ...base, rounds: [{ judged: true, avg_accuracy: 80 }, { judged: true, avg_accuracy: null }, { judged: false, avg_accuracy: 99 }] });
    expect(x.rounds).toBe(2 * XP.judgedRound);
    expect(x.accuracy).toBe(40);
  });
  it("is not driven by spend: one round with many tickets = one round", () => {
    const one = computeXp({ ...base, rounds: [{ judged: true, avg_accuracy: 50 }] });
    expect(one.total).toBe(XP.judgedRound + 25);
  });
  it("caps practice XP per day", () => {
    const x = computeXp({ ...base, practiceDays: [{ day: "2026-12-20", n: 40 }, { day: "2026-12-21", n: 2 }], practiceCap: 5 });
    expect(x.practice).toBe((5 + 2) * XP.practice);
  });
  it("counts each daily once", () => {
    const x = computeXp({ ...base, daily: [{ day: "2026-12-20", accuracy: 100 }, { day: "2026-12-20", accuracy: 100 }] });
    expect(x.daily).toBe(XP.daily + XP.dailyAccuracyMax);
  });
  it("adds streak", () => expect(computeXp({ ...base, streak: 3 }).streak).toBe(30));
});

describe("levels", () => {
  it("maps XP to tiers with progress", () => {
    expect(levelFor(0).name).toBe("Rookie");
    expect(levelFor(149).name).toBe("Rookie");
    const m = levelFor(150);
    expect(m.name).toBe("Marksman");
    expect(m.toNext).toBe(350);
    expect(levelFor(325).progress).toBeCloseTo(0.5);
    const e = levelFor(5000);
    expect(e.name).toBe("Elite");
    expect(e.next).toBeNull();
    expect(e.progress).toBe(1);
  });
  it("normalises admin tiers (sorted, first at 0, junk dropped)", () => {
    const t = normTiers([{ name: "B", minXp: 100 }, { name: "A", minXp: 10 }, { name: "", minXp: 5 }]);
    expect(t).toEqual([{ name: "A", minXp: 0 }, { name: "B", minXp: 100 }]);
    expect(normTiers(null)[0].name).toBe("Rookie");
  });
});

describe("daily", () => {
  it("rotates deterministically by SAST date", () => {
    expect(dailyIndex("2026-12-23", 5)).toBe(dailyIndex("2026-12-23", 5));
    expect(dailyIndex("2026-12-23", 5)).toBe(20445 % 5);
    expect(dailyIndex("2026-12-24", 5)).toBe((dailyIndex("2026-12-23", 5) + 1) % 5);
    expect(dailyIndex("2026-12-24", 0)).toBe(-1);
  });
  it("uses SAST, not UTC, for the day", () => {
    expect(sastDay(new Date("2026-12-23T22:30:00Z"))).toBe("2026-12-24");
    expect(sastDay(new Date("2026-12-23T21:59:00Z"))).toBe("2026-12-23");
  });
  it("allows one play per day", () => {
    expect(canPlayDaily([], "2026-12-23")).toBe(true);
    expect(canPlayDaily(["2026-12-23"], "2026-12-23")).toBe(false);
    expect(canPlayDaily(["2026-12-22"], "2026-12-23")).toBe(true);
  });
  it("computes the daily streak", () => {
    expect(dailyStreak(["2026-12-21", "2026-12-22", "2026-12-23"], "2026-12-23")).toBe(3);
    expect(dailyStreak(["2026-12-21", "2026-12-22"], "2026-12-23")).toBe(2);
    expect(dailyStreak(["2026-12-20", "2026-12-22"], "2026-12-23")).toBe(1);
    expect(dailyStreak([], "2026-12-23")).toBe(0);
  });
});

import { describe, expect, it } from "vitest";
import { pickWelcome, dailyStreakFrom, type WelcomeInput } from "./welcome";
import { displayName, formatActivity, usableEvents, quietPath, relTime, type ActivityEvent } from "./activity";
import { dedupeKey, capAllows, isDeadSubscription, isResponsibleCopy, sastDay } from "../push/rules";

const NOW = Date.parse("2026-12-23T10:00:00Z");
const base: WelcomeInput = {
  firstName: "Thandi", today: "2026-12-23", now: NOW, results: null, dailyAvailable: true, dailyDays: ["2026-12-23"],
  closing: null, pointsExpiring: 0, pointsExpireAt: null, level: "Rookie", streak: 0,
};
const results = { round: "042", title: "Golden Hour", slug: "golden-hour", published_at: "2026-12-22T10:00:00Z" };
const closing = { round: "043", title: null, slug: "r043", closes_at: "2026-12-24T10:00:00Z", unplaced: 2 };

describe("welcome priority", () => {
  it("results beat everything", () => {
    const m = pickWelcome({ ...base, results, dailyDays: [], closing, pointsExpiring: 50, pointsExpireAt: "2026-12-25T00:00:00Z" });
    expect(m.kind).toBe("results");
    expect(m.href).toBe("/winners/golden-hour");
  });
  it("stale results (>7d) are ignored", () => {
    expect(pickWelcome({ ...base, results: { ...results, published_at: "2026-12-10T00:00:00Z" } }).kind).toBe("generic");
  });
  it("daily unplayed comes next, with streak", () => {
    const m = pickWelcome({ ...base, dailyDays: ["2026-12-21", "2026-12-22"], closing });
    expect(m.kind).toBe("daily");
    expect(m.body).toContain("2-day streak");
  });
  it("daily not offered when unavailable", () => {
    expect(pickWelcome({ ...base, dailyAvailable: false, dailyDays: [], closing }).kind).toBe("closing");
  });
  it("closing within 48h with unplaced picks", () => {
    const m = pickWelcome({ ...base, closing });
    expect(m.kind).toBe("closing");
    expect(m.title).toBe("Round 043 closes in 24h");
    expect(m.body).toContain("2 picks");
  });
  it("closing ignored when all picks placed or > 48h away", () => {
    expect(pickWelcome({ ...base, closing: { ...closing, unplaced: 0 } }).kind).toBe("generic");
    expect(pickWelcome({ ...base, closing: { ...closing, closes_at: "2026-12-26T10:00:00Z" } }).kind).toBe("generic");
  });
  it("points expiring within 14 days", () => {
    const m = pickWelcome({ ...base, pointsExpiring: 120, pointsExpireAt: "2026-12-30T10:00:00Z" });
    expect(m.kind).toBe("points");
    expect(m.title).toBe("120 points expire in 7 days");
    expect(pickWelcome({ ...base, pointsExpiring: 120, pointsExpireAt: "2027-02-01T00:00:00Z" }).kind).toBe("generic");
  });
  it("generic shows level and streaks", () => {
    const m = pickWelcome({ ...base, dailyDays: ["2026-12-22", "2026-12-23"], streak: 3 });
    expect(m.kind).toBe("generic");
    expect(m.title).toBe("Welcome back, Thandi.");
    expect(m.body).toBe("Level: Rookie. Daily streak: 2 days. Round streak: 3.");
  });
  it("daily streak counts back from yesterday when today unplayed", () => {
    expect(dailyStreakFrom(["2026-12-20", "2026-12-21", "2026-12-22"], "2026-12-23")).toBe(3);
    expect(dailyStreakFrom(["2026-12-20"], "2026-12-23")).toBe(0);
  });
  it("copy never talks about buying", () => {
    for (const m of [pickWelcome({ ...base, results }), pickWelcome({ ...base, dailyDays: [] }), pickWelcome({ ...base, closing }), pickWelcome(base)])
      expect(isResponsibleCopy(m.title, m.body, m.cta)).toBe(true);
  });
});

describe("activity anonymisation", () => {
  it("first name + initial only", () => {
    expect(displayName("thandi", "Mokoena")).toBe("Thandi M.");
    expect(displayName("Thandi Grace", "m")).toBe("Thandi M.");
    expect(displayName("Sipho", null)).toBe("Sipho");
  });
  it("falls back to A player for empty or email-like names", () => {
    expect(displayName(null, "M")).toBe("A player");
    expect(displayName("  ", "M")).toBe("A player");
    expect(displayName("joe@example.com", "X")).toBe("A player");
    expect(displayName("user123", null)).toBe("A player");
  });
  const ev = (p: Partial<ActivityEvent>): ActivityEvent => ({ kind: "order", at: "2026-12-23T09:56:00Z", first: "Thandi", initial: "M", round: "Golden Hour", tickets: 3, distance: null, milestone: null, day: null, ...p });
  it("formats orders, dailies and milestones without surnames", () => {
    expect(formatActivity(ev({}), NOW, "2026-12-23")).toEqual({ text: "Thandi M. entered Golden Hour with 3 tickets", when: "4 mins ago" });
    expect(formatActivity(ev({ kind: "daily", distance: 12, day: "2026-12-23" }), NOW, "2026-12-23")!.text).toBe("Thandi M. got within 12px in today's daily");
    expect(formatActivity(ev({ kind: "milestone", milestone: 1000, first: null }), NOW, "2026-12-23")!.text).toMatch(/^Golden Hour just passed 1.000 tickets$/);
    const t = formatActivity(ev({ first: "Thandi", initial: "Mokoena" }), NOW, "2026-12-23")!.text;
    expect(t).not.toContain("Mokoena");
  });
  it("shows nothing with fewer than 3 real events", () => {
    expect(usableEvents([ev({}), ev({})], NOW, "2026-12-23")).toEqual([]);
    expect(usableEvents([ev({}), ev({}), ev({ tickets: 0 })], NOW, "2026-12-23")).toEqual([]);
    expect(usableEvents([ev({}), ev({}), ev({})], NOW, "2026-12-23")).toHaveLength(3);
  });
  it("is quiet on game, money and admin paths", () => {
    for (const p of ["/cart", "/basket", "/checkout/abc", "/admin", "/daily", "/practice", "/play/golden-hour"]) expect(quietPath(p)).toBe(true);
    for (const p of ["/", "/account", "/winners", "/play"]) expect(quietPath(p)).toBe(false);
  });
  it("relative time", () => {
    expect(relTime("2026-12-23T09:59:50Z", NOW)).toBe("just now");
    expect(relTime("2026-12-23T07:00:00Z", NOW)).toBe("3 hours ago");
  });
});

describe("push dedupe + cap", () => {
  it("dedupe keys are stable per notice and user", () => {
    expect(dedupeKey("results", "u1", "c1")).toBe(dedupeKey("results", "u1", "c1"));
    expect(dedupeKey("results", "u1", "c1")).not.toBe(dedupeKey("results", "u2", "c1"));
    expect(dedupeKey("daily", "u1", "2026-12-23")).not.toBe(dedupeKey("daily", "u1", "2026-12-24"));
    expect(dedupeKey("closing", "u1", "c1")).not.toBe(dedupeKey("results", "u1", "c1"));
  });
  it("one push a day except results", () => {
    expect(capAllows("daily", [])).toBe(true);
    expect(capAllows("daily", ["closing"])).toBe(false);
    expect(capAllows("closing", ["daily"])).toBe(false);
    expect(capAllows("results", ["daily", "closing"])).toBe(true);
    expect(capAllows("daily", ["results"])).toBe(true);
  });
  it("404/410 subscriptions are dead", () => {
    expect(isDeadSubscription(404)).toBe(true);
    expect(isDeadSubscription(410)).toBe(true);
    expect(isDeadSubscription(429)).toBe(false);
    expect(isDeadSubscription(undefined)).toBe(false);
  });
  it("SAST day rolls at 22:00 UTC", () => {
    expect(sastDay(Date.parse("2026-12-23T21:59:00Z"))).toBe("2026-12-23");
    expect(sastDay(Date.parse("2026-12-23T22:00:00Z"))).toBe("2026-12-24");
  });
  it("flags spend copy", () => {
    expect(isResponsibleCopy("Buy more tickets")).toBe(false);
    expect(isResponsibleCopy("Results are out for Golden Hour")).toBe(true);
  });
});

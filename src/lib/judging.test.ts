import { describe, expect, it } from "vitest";
import { distance, judge, judgedPoint, rankingCsv, wonPrizeId, type Mark, type TicketPick } from "./judging";

const marks = (pts: [number, number][]): Mark[] => pts.map(([x, y], i) => ({ x, y, slot: i + 1 }));
const five = marks([[1000, 500], [1010, 510], [990, 490], [1005, 495], [995, 505]]); // mean (1000, 500)
let n = 0;
const t = (x: number | null, y: number | null, userId?: string, lockedAt?: string | null, extra: Partial<TicketPick> = {}): TicketPick => {
  n++;
  return { id: `t${n}`, number: `${n}`, userId: userId ?? `u${n}`, x, y, lockedAt: lockedAt === undefined ? `2026-12-0${(n % 9) + 1}T00:00:00Z` : lockedAt, ...extra };
};

describe("judgedPoint", () => {
  it("is the mean of 5 marks, unrounded", () => {
    expect(judgedPoint(five)).toEqual({ x: 1000, y: 500 });
    expect(judgedPoint(marks([[1, 1], [2, 2], [2, 2], [2, 2], [2, 2]]))).toEqual({ x: 1.8, y: 1.8 });
  });
  it("needs exactly 5 distinct slots", () => {
    expect(() => judgedPoint(five.slice(0, 4))).toThrow();
    expect(() => judgedPoint([...five.slice(0, 4), { ...five[0] }])).toThrow(/Duplicate/);
  });
});

describe("judge", () => {
  it("picks the closest pick by Euclidean distance and ranks all", () => {
    n = 0;
    const o = judge(five, [t(1100, 500), t(1003, 504), t(null, null), t(1000, 520, "x", null, { voided: true }), t(0, 0)]);
    expect(o.winner?.id).toBe("t2");
    expect(o.winner?.distance).toBe(5);
    expect(o.ranking.map((r) => r.id)).toEqual(["t2", "t1", "t5"]);
    expect(o.excluded).toBe(2);
    expect(o.tieBreakStage).toBe("none");
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });
  it("same player tied with themselves: earliest ticket, no tie-break", () => {
    n = 0;
    const o = judge(five, [t(1010, 500, "a", "2026-12-02T00:00:00Z"), t(990, 500, "a", "2026-12-01T00:00:00Z")]);
    expect(o.winner?.id).toBe("t2");
    expect(o.tieBreakStage).toBe("none");
  });
  it("stage 1 next-best pick separates tied players", () => {
    n = 0;
    const o = judge(five, [t(1010, 500, "a"), t(990, 500, "b"), t(1100, 500, "a"), t(1050, 500, "b")]);
    expect(o.winner?.userId).toBe("b");
    expect(o.tieBreakStage).toBe("next_best");
    expect(o.needsPanelVote).toBe(false);
  });
  it("unresolved tie needs a panel vote; earliest ticket shown provisionally", () => {
    n = 0;
    const o = judge(five, [t(1010, 500, "a", "2026-12-05T00:00:00Z"), t(990, 500, "b", "2026-12-03T00:00:00Z")]);
    expect(o.needsPanelVote).toBe(true);
    expect(o.tieBreakStage).toBe("panel_vote");
    expect(o.winner?.userId).toBe("b");
    expect(o.ranking.map((r) => r.rank)).toEqual([1, 1]);
  });
  it("no tickets: no winner", () => {
    expect(judge(five, []).winner).toBeNull();
  });
  it("csv lists every ticket", () => {
    n = 0;
    expect(rankingCsv(judge(five, [t(1003, 504)]))).toContain("1,1,1003,504,5.0000");
  });
});

describe("one competition period, many prizes", () => {
  it("ranks tickets across all prizes; the winner's prize is the one their ticket was bought for", () => {
    n = 0;
    const o = judge(five, [
      t(1050, 500, "a", undefined, { prizeId: "polo" }), // 50 px, best Polo ticket
      t(1006, 508, "b", undefined, { prizeId: "rolex" }), // 10 px, overall closest
      t(1020, 500, "c", undefined, { prizeId: "polo" }), // 20 px
      t(900, 500, "d", undefined, { prizeId: "gold" }),
    ]);
    expect(o.ranking.map((r) => r.prizeId)).toEqual(["rolex", "polo", "polo", "gold"]);
    expect(o.winner?.userId).toBe("b");
    expect(o.winner?.distance).toBe(10);
    expect(wonPrizeId(o)).toBe("rolex");
    expect(rankingCsv(o)).toContain("1,2,1006,508,10.0000,rolex");
  });
  it("a tie broken by next-best picks counts picks on every prize; the prize is still the winning ticket's", () => {
    n = 0;
    const o = judge(five, [
      t(1010, 500, "a", undefined, { prizeId: "polo" }),
      t(990, 500, "b", undefined, { prizeId: "gold" }),
      t(1000, 530, "b", undefined, { prizeId: "rolex" }), // b's next-best, on another prize
      t(1000, 560, "a", undefined, { prizeId: "polo" }),
    ]);
    expect(o.tieBreakStage).toBe("next_best");
    expect(o.winner?.userId).toBe("b");
    expect(wonPrizeId(o)).toBe("gold");
  });
  it("no winner, no prize", () => {
    expect(wonPrizeId(judge(five, []))).toBeNull();
  });
});

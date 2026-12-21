/**
 * Spot the Ball judging maths. Pure functions only (no I/O) so they can be unit-tested.
 *
 * Coordinates: original image pixels, origin top-left, integers 0..width / 0..height —
 * the same system the play page stores in tickets.pick_x / pick_y.
 *
 * Owner rules: 5 judges each place one mark; the judged point is the mean of their X and Y
 * (kept as a decimal, not rounded). Every valid pick is ranked by Euclidean distance to it.
 * Ties (BUILD_SPEC §8.6 step 5): stage 1 "next-best pick" between the tied players; if that
 * cannot separate them, stage 2 (panel vote) is required — the earliest ticket is shown as the
 * provisional placeholder and the result is flagged so it cannot be confirmed blindly.
 */

export const JUDGES_PER_COMPETITION = 5;
/** Distances closer than this are treated as equal (floating-point noise only). */
export const TIE_EPSILON = 1e-9;

export type Point = { x: number; y: number };
export type Mark = Point & { slot: number };
export type TicketPick = {
  id: string;
  number: string;
  userId: string;
  x: number | null;
  y: number | null;
  lockedAt: string | null;
  voided?: boolean;
  /** The prize this ticket was bought for. The winning ticket's prize is the prize won. */
  prizeId?: string | null;
};
/** One ranking spans every ticket in the competition period, whichever prize it was bought for. */
export type RankedTicket = { id: string; number: string; userId: string; x: number; y: number; lockedAt: string | null; distance: number; rank: number; prizeId: string | null };
export type TieBreakStage = "none" | "next_best" | "panel_vote";
export type JudgingOutcome = {
  judged: Point;
  ranking: RankedTicket[];
  winner: RankedTicket | null;
  tieBreakStage: TieBreakStage;
  /** Tickets (of different players) sharing the closest distance; empty when there is no tie. */
  tied: RankedTicket[];
  /** True when stage 1 could not separate the players: a panel vote (stage 2) must decide. */
  needsPanelVote: boolean;
  excluded: number;
};

/** Mean of the judges' marks. Throws unless exactly `expected` marks with distinct slots are given. */
export function judgedPoint(marks: Mark[], expected = JUDGES_PER_COMPETITION): Point {
  if (marks.length !== expected) throw new Error(`Need ${expected} judge marks, got ${marks.length}`);
  if (new Set(marks.map((m) => m.slot)).size !== marks.length) throw new Error("Duplicate judge slot");
  for (const m of marks) if (!Number.isFinite(m.x) || !Number.isFinite(m.y)) throw new Error("Invalid mark");
  return {
    x: marks.reduce((s, m) => s + m.x, 0) / marks.length,
    y: marks.reduce((s, m) => s + m.y, 0) / marks.length,
  };
}

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

const same = (a: number, b: number) => Math.abs(a - b) <= TIE_EPSILON;
const time = (t: string | null) => (t ? Date.parse(t) : Number.POSITIVE_INFINITY);
/** Deterministic order for equal distances: earliest locked ticket, then ticket number, then id. */
function earliest(a: RankedTicket, b: RankedTicket) {
  return time(a.lockedAt) - time(b.lockedAt) || a.number.localeCompare(b.number, "en", { numeric: true }) || a.id.localeCompare(b.id);
}

/**
 * Rank every valid ticket in the period (across all its prizes) and pick the provisional winner.
 * The prize won is the winning ticket's prizeId (see wonPrizeId).
 */
export function judge(marks: Mark[], tickets: TicketPick[], expected = JUDGES_PER_COMPETITION): JudgingOutcome {
  const judged = judgedPoint(marks, expected);
  const valid = tickets.filter((t) => !t.voided && Number.isFinite(t.x) && Number.isFinite(t.y) && t.x !== null && t.y !== null);
  const sorted = valid
    .map((t) => ({ id: t.id, number: t.number, userId: t.userId, x: t.x as number, y: t.y as number, lockedAt: t.lockedAt, distance: distance(judged, { x: t.x as number, y: t.y as number }), rank: 0, prizeId: t.prizeId ?? null }))
    .sort((a, b) => (same(a.distance, b.distance) ? earliest(a, b) : a.distance - b.distance));
  // Equal distances share a rank (1, 2, 2, 4 ...).
  sorted.forEach((r, i) => { r.rank = i > 0 && same(r.distance, sorted[i - 1].distance) ? sorted[i - 1].rank : i + 1; });

  const base = { judged, ranking: sorted, excluded: tickets.length - valid.length };
  if (sorted.length === 0) return { ...base, winner: null, tieBreakStage: "none", tied: [], needsPanelVote: false };

  const top = sorted.filter((r) => r.rank === 1);
  const players = Array.from(new Set(top.map((r) => r.userId)));
  if (players.length === 1) return { ...base, winner: top[0], tieBreakStage: "none", tied: [], needsPanelVote: false };

  // Stage 1, next-best pick: compare each tied player's 2nd, 3rd ... closest picks until one is
  // strictly closer or someone runs out of picks.
  const lists = new Map(players.map((p) => [p, sorted.filter((r) => r.userId === p).map((r) => r.distance)]));
  let alive = players;
  for (let k = 1; alive.length > 1; k++) {
    if (alive.some((p) => lists.get(p)!.length <= k)) break;
    const best = Math.min(...alive.map((p) => lists.get(p)![k]));
    alive = alive.filter((p) => same(lists.get(p)![k], best));
  }
  if (alive.length === 1) {
    return { ...base, winner: top.find((r) => r.userId === alive[0])!, tieBreakStage: "next_best", tied: top, needsPanelVote: false };
  }
  return { ...base, winner: top[0], tieBreakStage: "panel_vote", tied: top.filter((r) => alive.includes(r.userId)), needsPanelVote: true };
}

/** Full ranking as CSV (ticket numbers and distances only, no names) for the ranking snapshot. */
export function rankingCsv(o: JudgingOutcome): string {
  const head = `# judged_x=${o.judged.x},judged_y=${o.judged.y}\nrank,ticket,pick_x,pick_y,distance_px,prize_id\n`;
  return head + o.ranking.map((r) => `${r.rank},${r.number},${r.x},${r.y},${r.distance.toFixed(4)},${r.prizeId ?? ""}`).join("\n") + "\n";
}

/** The prize won: the prize the winning ticket was bought for (null when there is no winner). */
export function wonPrizeId(o: JudgingOutcome): string | null {
  return o.winner?.prizeId ?? null;
}

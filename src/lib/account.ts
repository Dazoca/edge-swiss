import type { MyRewards, RoundStat } from "@/lib/use-rewards";
import { REASON_LABEL, type LedgerReason } from "@/lib/rewards";

/** Sums behind the account page. Everything here is worked out from the member's own data. */

export const roundName = (r: string) => r.replace(/\s*MOCK$/, "");

export const judgedRounds = (rounds: RoundStat[]) => rounds.filter((x) => x.judged && x.best_distance != null);

/** Average accuracy over every judged pick. */
export function overallAccuracy(rounds: RoundStat[]): number | null {
  const judged = rounds.filter((x) => x.judged && x.avg_accuracy != null && x.judged_picks > 0), n = judged.reduce((s, x) => s + x.judged_picks, 0);
  return n ? judged.reduce((s, x) => s + (x.avg_accuracy as number) * x.judged_picks, 0) / n : null;
}

/** Where the accuracy columns start, so close rounds can be told apart: the ten below the lowest round. */
export const columnFloor = (values: number[]) => (values.length ? Math.max(0, Math.min(80, Math.floor((Math.min(...values) - 5) / 10) * 10)) : 0);

/** Next step in rands that a points balance is working towards, and the one below it. R50 steps, then R100 from R200. */
export function milestone(valueCents: number): { from: number; to: number; share: number } {
  const step = valueCents >= 20000 ? 10000 : 5000, from = Math.floor(Math.max(0, valueCents) / step) * step;
  return { from, to: from + step, share: (Math.max(0, valueCents) - from) / step };
}

/** Rings for the target that suit how far away the picks are. */
export function ringsFor(px: number[]): number[] {
  const max = Math.max(0, ...px);
  return max <= 60 ? [10, 30, 60] : max <= 150 ? [25, 75, 150] : max <= 400 ? [50, 150, 400] : [100, 400, 1000];
}

/** Monday to Sunday around `today` (YYYY-MM-DD), and whether each day was played. */
export function playWeek(today: string, played: string[]): { day: string; letter: string; played: boolean; today: boolean }[] {
  const t = new Date(`${today}T12:00:00Z`), monday = t.getTime() - ((t.getUTCDay() + 6) % 7) * 86_400_000;
  return ["M", "T", "W", "T", "F", "S", "S"].map((letter, i) => { const day = new Date(monday + i * 86_400_000).toISOString().slice(0, 10); return { day, letter, played: played.includes(day), today: day === today }; });
}

type Entry = MyRewards["ledger"][number] & { competition_id?: string | null; order_id?: string | null };
export type PointsGroup = { key: string; title: string; note: string; date: string; total: number };

/** Points entries gathered by round, so one round reads as one line. Newest first. */
export function pointsHistory(r: Pick<MyRewards, "ledger" | "stats">): PointsGroup[] {
  const ledger = r.ledger as Entry[], rounds = new Map(r.stats.rounds.map((x) => [x.competition_id, x.round])), ofOrder = new Map<string, string>();
  for (const l of ledger) if (l.order_id && l.competition_id) ofOrder.set(l.order_id, l.competition_id);
  const groups = new Map<string, { title: string; date: string; total: number; why: LedgerReason[] }>();
  for (const l of ledger) {
    const comp = l.competition_id ?? (l.order_id ? ofOrder.get(l.order_id) : undefined), key = comp ? `c:${comp}` : l.order_id ? `o:${l.order_id}` : `e:${l.id}`;
    const round = comp ? rounds.get(comp) : undefined, name = REASON_LABEL[l.reason] ?? l.reason;
    const g = groups.get(key) ?? { title: round ? roundName(round) : comp || l.order_id ? "Order" : name, date: l.created_at, total: 0, why: [] };
    g.total += l.delta;
    if (l.created_at > g.date) g.date = l.created_at;
    if (!g.why.includes(l.reason)) g.why.push(l.reason);
    groups.set(key, g);
  }
  return [...groups].map(([key, g]) => ({ key, title: g.title, date: g.date, total: g.total, note: g.why.map((x) => REASON_LABEL[x] ?? x).filter((x) => x !== g.title).join(", ") })).sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** Points a member earned from one round's result. */
export const pointsFromRound = (r: Pick<MyRewards, "ledger">, competitionId: string) =>
  (r.ledger as Entry[]).filter((l) => l.competition_id === competitionId && (l.reason === "accuracy" || l.reason === "streak")).reduce((s, l) => s + l.delta, 0);

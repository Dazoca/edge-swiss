import type { SupabaseClient } from "@supabase/supabase-js";

export const KPI_RANGES = ["7d", "30d", "90d", "custom"] as const;
export type KpiRange = (typeof KPI_RANGES)[number];
export type KpiQuery = { range: KpiRange; from: string; to: string };
export type Headline = { revenue_cents: number; orders: number; tickets: number; signups: number; verified: number; active_players: number };
export type KpiCompetition = {
  id: string; number: string; slug: string; title: string | null; status: string; opens_at: string | null; closes_at: string | null;
  max_paid_tickets_per_person: number | null; tickets_total: number; tickets_period: number; players: number; revenue_cents: number; revenue_period_cents: number;
  /** The prizes in the period. */
  prizes?: { prize_id: string; slug: string; name: string; ticket_price_cents: number; tickets_total: number; tickets_period: number; players: number; revenue_cents: number }[];
};
export type KpiData = {
  from: string; to: string; prev_from: string; current: Headline; previous: Headline;
  funnel: { signups: number; verified: number; first_purchase: number; repeat_purchase: number };
  daily: { day: string; revenue_cents: number; tickets: number; signups: number }[];
  competitions: KpiCompetition[];
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;
/** SAST is a fixed UTC+2 (no DST), so day boundaries are exact. */
export const sastMidnight = (ymd: string) => new Date(`${ymd}T00:00:00+02:00`);
export const sastToday = (now = new Date()) => new Date(now.getTime() + 2 * 3600_000).toISOString().slice(0, 10);
const addDays = (ymd: string, n: number) => new Date(sastMidnight(ymd).getTime() + n * DAY_MS + 2 * 3600_000).toISOString().slice(0, 10);

export function parseKpiQuery(sp: URLSearchParams, now = new Date()): KpiQuery {
  const today = sastToday(now);
  let range = (KPI_RANGES as readonly string[]).includes(sp.get("range") ?? "") ? (sp.get("range") as KpiRange) : "30d";
  if (range === "custom") {
    let from = sp.get("from") ?? "", to = sp.get("to") ?? "";
    if (DATE.test(from) && DATE.test(to) && !isNaN(sastMidnight(from).getTime()) && !isNaN(sastMidnight(to).getTime())) {
      if (from > to) [from, to] = [to, from];
      if ((sastMidnight(to).getTime() - sastMidnight(from).getTime()) / DAY_MS <= 1000) return { range, from, to };
    }
    range = "30d";
  }
  const n = Number(range.replace("d", ""));
  return { range, from: addDays(today, -(n - 1)), to: today };
}

/** Inclusive SAST dates -> half-open UTC interval [from 00:00, to+1 00:00). */
export const kpiBounds = (q: KpiQuery) => ({ from: sastMidnight(q.from), to: new Date(sastMidnight(q.to).getTime() + DAY_MS) });

export async function loadKpis(db: SupabaseClient, q: KpiQuery) {
  const b = kpiBounds(q);
  const { data, error } = await db.rpc("admin_kpis", { p_from: b.from.toISOString(), p_to: b.to.toISOString() });
  if (error) throw new Error(error.message);
  return data as KpiData;
}

/** Percent change vs previous; null when there's no baseline (avoid divide-by-zero). */
export function pctChange(cur: number, prev: number): number | null {
  if (!prev) return cur ? null : 0;
  return ((cur - prev) / prev) * 100;
}
export const safeDiv = (a: number, b: number) => (b ? a / b : 0);
export const zar = (cents: number) => "R" + new Intl.NumberFormat("en-ZA", { maximumFractionDigits: cents % 100 ? 2 : 0, minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
export const daysLeft = (closes: string | null, now = Date.now()) => (closes ? Math.max(0, Math.ceil((new Date(closes).getTime() - now) / DAY_MS)) : null);

// Game layer maths: levels/XP, daily rotation. Skill + participation only — NEVER spend.
// (Rounds count once however many tickets you buy; accuracy uses your per-round average.)

export type LevelTier = { name: string; minXp: number };
export const DEFAULT_LEVELS: LevelTier[] = [
  { name: "Rookie", minXp: 0 },
  { name: "Marksman", minXp: 150 },
  { name: "Sharpshooter", minXp: 500 },
  { name: "Elite", minXp: 1200 },
];

export const XP = {
  judgedRound: 25,          // per judged round you played (once per round, not per ticket)
  accuracyMax: 50,          // + up to 50 × your average accuracy in that round
  streakPerRound: 10,       // × current round streak
  practice: 2,              // per practice pick …
  practiceCapDefault: 5,    // … counted at most N per day
  daily: 10,                // per daily challenge played (max one a day, server-enforced)
  dailyAccuracyMax: 10,     // + up to 10 × daily accuracy
} as const;

export type XpInput = {
  rounds: { judged: boolean; avg_accuracy: number | null }[];  // from my_rewards().stats.rounds
  streak: number;
  practiceDays: { day: string; n: number }[];
  practiceCap?: number;
  daily: { day: string; accuracy: number }[];
};

export type XpBreakdown = { rounds: number; accuracy: number; streak: number; practice: number; daily: number; total: number };

export function computeXp(i: XpInput): XpBreakdown {
  const judged = i.rounds.filter((r) => r.judged);
  const rounds = judged.length * XP.judgedRound;
  const accuracy = judged.reduce((s, r) => s + Math.round((clamp01((r.avg_accuracy ?? 0) / 100)) * XP.accuracyMax), 0);
  const streak = Math.max(0, Math.floor(i.streak)) * XP.streakPerRound;
  const cap = Math.max(0, i.practiceCap ?? XP.practiceCapDefault);
  const practice = i.practiceDays.reduce((s, d) => s + Math.min(cap, Math.max(0, d.n)) * XP.practice, 0);
  const seen = new Set<string>();
  let daily = 0;
  for (const d of i.daily) {
    if (seen.has(d.day)) continue; // once per day, even if the input repeats
    seen.add(d.day);
    daily += XP.daily + Math.round(clamp01(d.accuracy / 100) * XP.dailyAccuracyMax);
  }
  return { rounds, accuracy, streak, practice, daily, total: rounds + accuracy + streak + practice + daily };
}

export type Level = { index: number; name: string; xp: number; floor: number; next: LevelTier | null; progress: number; toNext: number };

export function levelFor(xp: number, tiers: LevelTier[] = DEFAULT_LEVELS): Level {
  const t = normTiers(tiers);
  let idx = 0;
  for (let k = 0; k < t.length; k++) if (xp >= t[k].minXp) idx = k;
  const cur = t[idx];
  const next = t[idx + 1] ?? null;
  const span = next ? next.minXp - cur.minXp : 1;
  const progress = next ? clamp01((xp - cur.minXp) / span) : 1;
  return { index: idx, name: cur.name, xp, floor: cur.minXp, next, progress, toNext: next ? Math.max(0, next.minXp - xp) : 0 };
}

export function normTiers(tiers: unknown): LevelTier[] {
  const arr = Array.isArray(tiers) ? tiers : [];
  const ok = arr
    .map((t) => ({ name: String((t as LevelTier)?.name ?? "").trim(), minXp: Math.max(0, Math.round(Number((t as LevelTier)?.minXp))) }))
    .filter((t) => t.name && Number.isFinite(t.minXp))
    .sort((a, b) => a.minXp - b.minXp);
  if (!ok.length) return DEFAULT_LEVELS;
  ok[0] = { ...ok[0], minXp: 0 };
  return ok;
}

/** Today's date in SAST (Africa/Johannesburg, UTC+2, no DST) as YYYY-MM-DD. */
export function sastDay(now: Date = new Date()): string {
  return new Date(now.getTime() + 2 * 3600_000).toISOString().slice(0, 10);
}

/** Deterministic daily pool index — mirrors game_daily_round(): days since 1970-01-01 mod pool size. */
export function dailyIndex(day: string, poolSize: number): number {
  if (poolSize <= 0) return -1;
  const days = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  return ((days % poolSize) + poolSize) % poolSize;
}

/** Consecutive SAST days played, ending today (or yesterday if today isn't played yet). */
export function dailyStreak(days: string[], today: string): number {
  const set = new Set(days);
  const prev = (d: string) => new Date(Date.parse(`${d}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  let d = set.has(today) ? today : prev(today);
  let n = 0;
  while (set.has(d)) { n++; d = prev(d); }
  return n;
}

/** Client mirror of the server's once-per-day rule (server is authoritative: PK user_id+day). */
export function canPlayDaily(days: string[], today: string): boolean {
  return !days.includes(today);
}

function clamp01(n: number) { return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0; }

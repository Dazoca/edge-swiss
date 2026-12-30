"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { MyRewards } from "@/lib/use-rewards";
import { computeXp, dailyStreak, levelFor, normTiers, type Level, type XpBreakdown } from "@/lib/game";

type MyGameRaw = {
  level_tiers: unknown;
  practice_cap: number;
  practice_days: { day: string; n: number }[];
  daily: { day: string; accuracy: number }[];
  today: string;
};

export type MyGame = { xp: XpBreakdown; level: Level; dailyStreak: number; dailyPlayed: number; playedToday: boolean; practiceToday: number; practiceCap: number; days: string[]; today: string };

export function buildGame(raw: MyGameRaw, rewards: MyRewards | null): MyGame {
  const xp = computeXp({
    rounds: (rewards?.stats.rounds ?? []).map((r) => ({ judged: r.judged, avg_accuracy: r.avg_accuracy })),
    streak: rewards?.stats.streak ?? 0,
    practiceDays: raw.practice_days ?? [],
    practiceCap: raw.practice_cap,
    daily: raw.daily ?? [],
  });
  const days = (raw.daily ?? []).map((d) => d.day);
  return {
    xp,
    level: levelFor(xp.total, normTiers(raw.level_tiers)),
    dailyStreak: dailyStreak(days, raw.today),
    dailyPlayed: days.length,
    playedToday: days.includes(raw.today),
    practiceToday: (raw.practice_days ?? []).find((d) => d.day === raw.today)?.n ?? 0,
    practiceCap: raw.practice_cap,
    days,
    today: raw.today,
  };
}

/** Level + daily stats for the signed-in player. `rewards` supplies judged rounds + streak. */
export function useGame(rewards: MyRewards | null, enabled = true, refresh = 0): MyGame | null {
  const [raw, setRaw] = useState<MyGameRaw | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const sb = supabase();
    if (!sb) return;
    let live = true;
    sb.rpc("my_game").then(({ data }) => { if (live && data) setRaw(data as MyGameRaw); });
    return () => { live = false; };
  }, [enabled, refresh]);
  return raw ? buildGame(raw, rewards) : null;
}

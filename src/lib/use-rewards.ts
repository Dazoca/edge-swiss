"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/member";
import { fromDb, type LedgerReason, type RewardsSettings } from "@/lib/rewards";

export type RoundStat = {
  round: string; title: string | null; competition_id: string; picks: number; judged: boolean;
  avg_distance: number | null; best_distance: number | null; avg_accuracy: number | null; judged_picks: number; opens: string;
};
export type MyRewards = {
  settings: RewardsSettings;
  balance: number;
  expiringSoon: number;
  nextExpiry: string | null;
  earnedTotal: number;
  ledger: { id: string; delta: number; reason: LedgerReason; note: string | null; created_at: string; expires_at: string | null }[];
  referral: { code: string; count: number; points: number };
  stats: { total_picks: number; rounds: RoundStat[]; rounds_played: number; streak: number };
  best: null | { id: string; number: string; x: number; y: number; jx: number; jy: number; round: string; title: string | null; distance: number; image: string | null; w: number | null; h: number | null };
  rank: null | { round: string; rank: number; players: number; top_percent: number };
};

const EVENT = "edge:rewards";
let cache: MyRewards | null = null;

/** Ask every useRewards() on the page to reload (after checkout, admin adjust, …). */
export function refreshRewards() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

/** The signed-in member's rewards snapshot from my_rewards() (server-computed, own data only). */
export function useRewards(): { data: MyRewards | null; loading: boolean; reload: () => void } {
  const { member, ready } = useMember();
  const [data, setData] = useState<MyRewards | null>(cache);
  const [loading, setLoading] = useState(!cache);

  const reload = useCallback(() => {
    const sb = supabase();
    if (!sb || !member) return;
    setLoading(true);
    sb.rpc("my_rewards").then(({ data: d, error }) => {
      setLoading(false);
      if (error || !d) return;
      const r = d as Record<string, any>;
      cache = {
        settings: fromDb(r.settings),
        balance: r.balance ?? 0,
        expiringSoon: r.expiring_soon ?? 0,
        nextExpiry: r.next_expiry ?? null,
        earnedTotal: r.earned_total ?? 0,
        ledger: r.ledger ?? [],
        referral: r.referral ?? { code: "", count: 0, points: 0 },
        stats: r.stats ?? { total_picks: 0, rounds: [], rounds_played: 0, streak: 0 },
        best: r.best ?? null,
        rank: r.rank ?? null,
      };
      setData(cache);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member?.id]);

  useEffect(() => {
    if (!ready) return;
    if (!member) { cache = null; setData(null); setLoading(false); return; }
    reload();
    window.addEventListener(EVENT, reload);
    return () => window.removeEventListener(EVENT, reload);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, member?.id, reload]);

  return { data, loading, reload };
}

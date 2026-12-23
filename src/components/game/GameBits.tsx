"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/member";
import { burst } from "@/lib/fly";
import { accuracyPercent } from "@/lib/rewards";
import type { MyGame } from "@/lib/use-game";
import { ResultRevealDialog } from "@/components/results/ResultRevealDialog";
import { Tile, Icon } from "@/components/account/RewardsSections";

export function gameImageUrl(path: string) {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/game-images/${path}`;
}

/** Level chip + progress bar for the player card (ink card, lime fill). Cosmetic trim at Sharpshooter+. */
export function LevelMeter({ g }: { g: MyGame | null }) {
  if (!g) return null;
  const { level } = g;
  return (
    <div className="relative mt-5 border-t pt-4" style={{ borderColor: "rgba(242,241,237,.16)" }} data-level={level.name}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="flex items-center gap-2">
          <span className={`eg-level-chip ${level.index >= 2 ? "eg-level-chip--trim" : ""}`}>{level.name}</span>
          <span className="font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted tabular">{level.xp} XP</span>
        </p>
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted tabular">
          {level.next ? `${level.toNext} XP to ${level.next.name}` : "Top level"}
        </p>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden" style={{ background: "rgba(242,241,237,.14)" }}
        role="progressbar" aria-label={`Level progress to ${level.next?.name ?? "top"}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)}>
        <div className="eg-level-fill h-full bg-lime" style={{ width: `${Math.round(level.progress * 100)}%` }} />
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">Levels come from skill and taking part, never from spend</p>
    </div>
  );
}

/** Fires a burst + toast when the level is higher than the last one this device saw. */
export function LevelUpWatcher({ g, uid }: { g: MyGame | null; uid: string | null }) {
  const [toast, setToast] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!g || !uid) return;
    const key = `edge-level-seen:${uid}`;
    const seen = localStorage.getItem(key);
    localStorage.setItem(key, String(g.level.index));
    if (seen != null && Number(seen) < g.level.index) {
      setToast(g.level.name);
      const t = setTimeout(() => setToast(null), 5200);
      return () => clearTimeout(t);
    }
  }, [g, uid]);
  useEffect(() => { if (toast && ref.current) burst(ref.current, 18); }, [toast]);
  if (!toast) return null;
  return (
    <div ref={ref} role="status" className="eg-toast field-ink" data-levelup>
      <span className="eg-level-chip eg-level-chip--trim">Level up</span>
      <span className="font-display text-[20px] font-bold tracking-[-0.02em]">You’re now {toast}</span>
      <button type="button" className="ml-2 text-ink-muted" aria-label="Dismiss" onClick={() => setToast(null)}>×</button>
    </div>
  );
}

/** Account tiles: level + daily streak, with the free practice/daily entry points. */
export function GameTiles({ g, className = "" }: { g: MyGame | null; className?: string }) {
  return (
    <Tile title="Skill & daily" icon="target" tone="lilac" className={className}>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">Level</p>
          <p className="mt-1 font-display text-[28px] font-bold leading-none tracking-[-0.02em]" data-tile="level">{g?.level.name ?? "—"}</p>
          <p className="mt-1 font-mono text-[12px] text-ink-muted tabular">{g ? `${g.level.xp} XP` : ""}</p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted"><Icon name="flame" className="h-3.5 w-3.5" />Daily streak</p>
          <p className="mt-1 font-display text-[28px] font-bold leading-none tabular" data-tile="daily-streak">{g?.dailyStreak ?? 0}<small className="ml-1 font-mono text-[12px] font-normal text-ink-muted">{g?.dailyStreak === 1 ? "day" : "days"}</small></p>
          <p className="mt-1 font-mono text-[12px] text-ink-muted">{g?.playedToday ? "Played today ✓" : "Today’s photo is waiting"}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/daily" className="inline-flex min-h-[44px] items-center bg-signal px-4 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-white hover:opacity-90">Daily challenge →</Link>
        <Link href="/practice" className="inline-flex min-h-[44px] items-center border border-ink px-4 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] hover:bg-ink hover:text-paper">Practice</Link>
      </div>
      <p className="mt-4 text-[12px] text-ink-muted">Free to play. No purchase needed. 18+ only.</p>
    </Tile>
  );
}

type Latest = { competition_id: string; round: string; title: string | null; number: string; x: number; y: number; jx: number; jy: number; distance: number; image: string | null; w: number | null; h: number | null };

/** Plays the reveal automatically, once per judged round, the first time the player visits after judging. */
export function AutoReveal({ uid }: { uid: string | null }) {
  const [latest, setLatest] = useState<Latest | null>(null);
  useEffect(() => {
    if (!uid) return;
    const sb = supabase();
    if (!sb) return;
    let live = true;
    sb.rpc("my_latest_reveal").then(({ data }) => {
      const l = data as Latest | null;
      if (!live || !l?.image) return;
      if (localStorage.getItem(`edge-reveal-seen:${uid}:${l.competition_id}`)) return;
      setLatest(l);
    });
    return () => { live = false; };
  }, [uid]);
  const done = useCallback(() => {
    if (uid && latest) localStorage.setItem(`edge-reveal-seen:${uid}:${latest.competition_id}`, new Date().toISOString());
  }, [uid, latest]);
  useEffect(() => { if (latest) done(); }, [latest, done]); // mark on show: once per round even if they navigate away
  if (!latest?.image) return null;
  return (
    <ResultRevealDialog autoOpen hideButton title={`${latest.round} is judged`} onClosed={() => setLatest(null)}
      data={{
        image: gameImageUrl(latest.image), w: latest.w ?? 3200, h: latest.h ?? 2133,
        pick: { x: latest.x, y: latest.y }, centre: { x: latest.jx, y: latest.jy },
        distance: latest.distance, accuracy: accuracyPercent(latest.distance, 800), label: "Your best pick", ticket: latest.number,
      }} />
  );
}

/** AutoReveal for pages that don't already know the member (e.g. /winners). */
export function AutoRevealMember() {
  const { member } = useMember();
  return <AutoReveal uid={member?.id ?? null} />;
}

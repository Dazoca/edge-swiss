"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/member";
import { burst } from "@/lib/fly";
import { accuracyPercent } from "@/lib/rewards";
import type { MyGame } from "@/lib/use-game";
import { ResultRevealDialog } from "@/components/results/ResultRevealDialog";

export function gameImageUrl(path: string) {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/game-images/${path}`;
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

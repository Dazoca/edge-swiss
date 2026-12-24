"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/member";
import { useGame } from "@/lib/use-game";
import type { Pt } from "@/lib/stb/coords";
import { ResultReveal, type RevealData } from "@/components/results/ResultReveal";
import { PickBoard } from "./PickBoard";
import { gameImageUrl } from "./GameBits";
import { engaged } from "@/lib/push/client";

type Today = {
  day: string; competition_id: string; number: string; title: string | null; image: string; w: number; h: number; played: boolean;
  mine: { x: number; y: number; jx: number; jy: number; distance: number; accuracy: number; points: number } | null;
};
type Board = { day: string; players: number; top: { rank: number; name: string; distance: number; accuracy: number; me: boolean }[]; me: { rank: number; distance: number } | null };

export function DailyGame() {
  const { member, ready } = useMember();
  const [today, setToday] = useState<Today | null | undefined>(undefined);
  const [board, setBoard] = useState<Board | null>(null);
  const [reveal, setReveal] = useState<RevealData | null>(null);
  const [fresh, setFresh] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const game = useGame(null, !!member, tick);

  const loadBoard = useCallback(async () => {
    const sb = supabase();
    const { data } = await sb!.rpc("daily_leaderboard", {});
    setBoard(data as Board);
  }, []);

  useEffect(() => {
    if (!ready || !member) return;
    const sb = supabase();
    if (!sb) return;
    sb.rpc("daily_today").then(({ data }) => {
      const t = data as Today | null;
      setToday(t);
      if (t?.played && t.mine) setReveal(toReveal(t, { x: t.mine.x, y: t.mine.y }, t.mine));
    });
    loadBoard();
  }, [ready, member, loadBoard]);

  const onLock = useCallback(async (p: Pt) => {
    if (!today) return;
    setErr(null);
    const { data, error } = await supabase()!.rpc("daily_play", { p_x: p.x, p_y: p.y });
    if (error || !data) { setErr(error?.message?.includes("Already") ? "You've already played today. Come back tomorrow." : "Couldn't save that pick. Please try again."); return; }
    const r = data as { x: number; y: number; jx: number; jy: number; distance: number; accuracy: number; points: number };
    setFresh(true);
    engaged("daily");
    setReveal(toReveal(today, { x: r.x, y: r.y }, r));
    setTick((t) => t + 1);
    loadBoard();
  }, [today, loadBoard]);

  if (!ready) return <div className="aspect-[3/2] w-full animate-pulse bg-paper-sunk" aria-hidden />;
  if (!member) {
    return (
      <div className="field-lilac p-6 md:p-10">
        <h2 className="font-display text-[28px] font-bold tracking-[-0.02em]">Sign in to play today’s photo</h2>
        <p className="mt-3 max-w-[52ch] text-[16px] text-ink-muted">One free pick a day, scored instantly, with a daily leaderboard and streak. No purchase needed. You can <Link href="/practice" className="underline">practise</Link> without an account.</p>
        <Link href="/account" className="mt-6 inline-flex min-h-[48px] items-center bg-signal px-6 font-mono text-[13px] font-semibold uppercase tracking-[0.06em] text-white">Sign in →</Link>
      </div>
    );
  }
  if (today === undefined) return <div className="aspect-[3/2] w-full animate-pulse bg-paper-sunk" aria-hidden />;
  if (today === null) return <p className="text-ink-muted">No daily photo yet. Check back after the first round is judged.</p>;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" data-daily={reveal ? "played" : "open"}>
      <div className="lg:col-span-8">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted">Daily · {today.day} · Photo from {today.number}</p>
          <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted" data-daily-streak>Streak {game?.dailyStreak ?? 0} {game?.dailyStreak === 1 ? "day" : "days"}</p>
        </div>
        {reveal ? (
          <div className="field-ink p-4 md:p-8">
            <ResultReveal key={fresh ? "fresh" : "seen"} data={reveal} />
            <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted">One pick a day. A new photo at midnight (SAST).</p>
          </div>
        ) : (
          <PickBoard image={gameImageUrl(today.image)} m={{ width: today.w, height: today.h }} onLock={onLock} lockLabel="Lock today’s pick" />
        )}
        {err && <p className="mt-3 text-[14px] text-[var(--live,#e8572e)]" role="alert">{err}</p>}
      </div>
      <aside className="field-lilac p-5 md:p-6 lg:col-span-4" aria-labelledby="daily-lb">
        <h2 id="daily-lb" className="font-display text-[22px] font-bold tracking-[-0.01em]">Today’s leaderboard</h2>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">{board?.players ?? 0} players · closest first</p>
        <ol className="mt-4 divide-y divide-rule" data-leaderboard>
          {(board?.top ?? []).map((r) => (
            <li key={`${r.rank}-${r.name}`} className={`flex items-baseline justify-between gap-3 py-2 ${r.me ? "font-semibold" : ""}`}>
              <span className="flex items-baseline gap-3"><span className="w-6 font-mono text-[12px] tabular text-ink-muted">{r.rank}</span>{r.name}{r.me && <span className="bg-lime px-1.5 font-mono text-[10px] uppercase text-[#171614]">You</span>}</span>
              <span className="font-mono text-[13px] tabular">{Number(r.distance).toFixed(1)} px</span>
            </li>
          ))}
          {!board?.top.length && <li className="py-2 text-ink-muted">Be the first today.</li>}
        </ol>
        {board?.me && board.me.rank > 10 && <p className="mt-3 border-t border-rule pt-3 font-mono text-[13px]">Your rank: {board.me.rank} · {Number(board.me.distance).toFixed(1)} px</p>}
        <p className="mt-5 text-[12px] text-ink-muted">Free to play, no purchase needed. 18+ only. Play responsibly.</p>
      </aside>
    </div>
  );
}

function toReveal(t: Today, pick: Pt, r: { jx: number; jy: number; distance: number; accuracy: number; points: number }): RevealData {
  return {
    image: gameImageUrl(t.image), w: t.w, h: t.h, pick, centre: { x: Number(r.jx), y: Number(r.jy) },
    distance: Number(r.distance), accuracy: Number(r.accuracy), points: r.points > 0 ? r.points : null, label: `Daily challenge · ${t.day}`,
  };
}

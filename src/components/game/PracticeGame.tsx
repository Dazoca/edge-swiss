"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/member";
import { distance, DEFAULT_MASTER, type Pt } from "@/lib/stb/coords";
import { accuracyPercent } from "@/lib/rewards";
import { ResultReveal, type RevealData } from "@/components/results/ResultReveal";
import { PickBoard } from "./PickBoard";
import { gameImageUrl } from "./GameBits";

type Round = { competition_id: string; number: string; title: string | null; image: string; w: number; h: number };

// Only used when no judged rounds exist yet: a seeded demo centre on a stock photo. Never a live round's answer.
const DEMO: Round = { competition_id: "demo", number: "Demo", title: "Demo photo", image: "/game/n042-master.jpg", w: DEFAULT_MASTER.width, h: DEFAULT_MASTER.height };
function seededCentre(seed: number): Pt {
  const r = (n: number) => { const x = Math.sin(seed * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
  return { x: Math.round(DEMO.w * (0.3 + r(1) * 0.4)), y: Math.round(DEMO.h * (0.3 + r(2) * 0.4)) };
}

export function PracticeGame() {
  const { member } = useMember();
  const [pool, setPool] = useState<Round[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [round, setRound] = useState(0); // remount key
  const [reveal, setReveal] = useState<RevealData | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb) { setPool([]); return; }
    sb.rpc("practice_rounds").then(({ data }) => {
      const p = (data as Round[] | null) ?? [];
      setPool(p);
      setIdx(p.length ? Math.floor(Math.random() * p.length) : 0);
    });
  }, []);

  const cur = pool && pool.length ? pool[idx % pool.length] : pool ? DEMO : null;

  const onLock = useCallback(async (p: Pt) => {
    if (!cur) return;
    setErr(null);
    let centre: Pt; let d: number; let acc: number;
    if (cur.competition_id === "demo") {
      centre = seededCentre(round + 1);
      d = distance(p, centre);
      acc = accuracyPercent(d, 800);
    } else {
      const sb = supabase();
      const { data, error } = await sb!.rpc("practice_play", { p_comp: cur.competition_id, p_x: p.x, p_y: p.y });
      if (error || !data) { setErr("Couldn't check that pick. Try another."); return; }
      const r = data as { jx: number; jy: number; distance: number; accuracy: number };
      centre = { x: Number(r.jx), y: Number(r.jy) }; d = Number(r.distance); acc = Number(r.accuracy);
    }
    setReveal({ image: gameImageUrl(cur.image), w: cur.w, h: cur.h, pick: p, centre, distance: d, accuracy: acc, label: `Practice · ${cur.number}` });
  }, [cur, round]);

  function next() {
    setReveal(null);
    setRound((r) => r + 1);
    if (pool && pool.length > 1) setIdx((i) => (i + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length);
  }

  if (!cur) return <div className="aspect-[3/2] w-full animate-pulse bg-paper-sunk motion-reduce:animate-none" aria-hidden />;

  return (
    <div data-practice={reveal ? "revealed" : "picking"}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted">
          {cur.competition_id === "demo" ? "Demo photo · seeded practice centre" : `Judged round ${cur.number}`} · One pick · Instant result
        </p>
        <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted">
          {member ? "Practice XP saved to your level (max 5 a day)" : <><Link href="/account" className="underline">Sign in</Link> to save practice XP</>}
        </p>
      </div>
      {reveal ? (
        <div className="field-ink max-w-[1040px] p-4 md:p-8">
          <ResultReveal key={round} data={reveal} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={next} data-next className="inline-flex min-h-[48px] items-center bg-signal px-6 font-mono text-[13px] font-semibold uppercase tracking-[0.06em] text-white hover:opacity-90">Try another →</button>
            <Link href="/prizes" className="inline-flex min-h-[48px] items-center rounded-full border border-current px-6 font-mono text-[13px] font-semibold uppercase tracking-[0.06em]">See the prizes</Link>
          </div>
        </div>
      ) : (
        <PickBoard key={round} image={gameImageUrl(cur.image)} m={{ width: cur.w, height: cur.h }} onLock={onLock} />
      )}
      {err && <p className="mt-3 text-[14px] text-[var(--live,#e8442a)]" role="alert">{err}</p>}
    </div>
  );
}

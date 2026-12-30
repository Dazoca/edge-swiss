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

// Our own practice picture. Its ball was at CENTRE, so this answer is real, and it never belongs to a paid round.
const OWN: Round = { competition_id: "own", number: "", title: null, image: "/game/practice-match.webp", w: 2400, h: 1500 };
const OWN_CENTRE: Pt = { x: Math.round(0.4388 * 2400), y: Math.round(0.1817 * 1500) };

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
      // Rounds marked MOCK are placeholders, not match photos.
      const p = ((data as Round[] | null) ?? []).filter((r) => !/mock/i.test(`${r.number} ${r.title ?? ""}`));
      setPool(p);
      setIdx(p.length ? Math.floor(Math.random() * p.length) : 0);
    });
  }, []);

  const cur = pool && pool.length ? pool[idx % pool.length] : pool ? OWN : null;

  const onLock = useCallback(async (p: Pt) => {
    const own = cur?.competition_id === "own";
  if (!cur) return;
    setErr(null);
    let centre: Pt; let d: number; let acc: number;
    if (cur.competition_id === "own") {
      centre = OWN_CENTRE;
      d = distance(p, centre);
      acc = accuracyPercent(d, 600);
    } else {
      const sb = supabase();
      const { data, error } = await sb!.rpc("practice_play", { p_comp: cur.competition_id, p_x: p.x, p_y: p.y });
      if (error || !data) { setErr("Couldn't check that pick. Try another."); return; }
      const r = data as { jx: number; jy: number; distance: number; accuracy: number };
      centre = { x: Number(r.jx), y: Number(r.jy) }; d = Number(r.distance); acc = Number(r.accuracy);
    }
    setReveal({ image: gameImageUrl(cur.image), w: cur.w, h: cur.h, pick: p, centre, distance: d, accuracy: acc, label: "A free go", free: true });
  }, [cur]);

  function next() {
    setReveal(null);
    setRound((r) => r + 1);
    if (pool && pool.length > 1) setIdx((i) => (i + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length);
  }

  const own = cur?.competition_id === "own";
  if (!cur) return <div className="aspect-[3/2] w-full animate-pulse bg-paper-sunk motion-reduce:animate-none" aria-hidden />;

  return (
    <div data-practice={reveal ? "revealed" : "picking"}>
      {own ? null : <p className="mb-4 text-[15px] text-taupe">{member ? "Practice counts towards your level, up to 5 a day." : <><Link href="/join" className="underline">Join free</Link> to count practice towards your level.</>}</p>}
      {reveal ? (
        <div className="fp-result">
          <ResultReveal key={round} data={reveal} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/prizes" data-ball="blue" className="fb-btn">Now play for real →</Link>
            {own ? null : <button type="button" onClick={next} data-next className="fb-link">Try another photo</button>}
          </div>
        </div>
      ) : (
        <PickBoard key={round} image={gameImageUrl(cur.image)} m={{ width: cur.w, height: cur.h }} onLock={onLock} />
      )}
      {err && <p className="mt-3 text-[14px] text-[var(--live,#e8442a)]" role="alert">{err}</p>}
    </div>
  );
}

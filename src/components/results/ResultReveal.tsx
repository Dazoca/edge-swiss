"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CountUp } from "@/components/motion/CountUp";
import { Confetti } from "@/components/motion/Confetti";
import { tick } from "@/lib/sound";
import { ShareButton } from "./ShareButton";

export type RevealData = {
  image: string | null;        // full image URL
  w: number; h: number;        // master size (px)
  pick: { x: number; y: number };
  centre: { x: number; y: number };
  distance: number;            // px
  accuracy?: number | null;    // %
  rank?: { rank: number; players: number } | null;
  points?: number | null;
  label?: string;              // e.g. round name
  ticket?: string;
  /** Free play: said on the shared picture. */
  free?: boolean;
};

/**
 * The result, played like a replay: the photo dims, your pick lands, the ball drops where the judges put it,
 * dots join the two, and the distance counts up. Reduced motion shows the final state at once.
 */
export function ResultReveal({ data, autoPlay = true, className = "", title }: { data: RevealData; autoPlay?: boolean; className?: string; title?: string }) {
  const [step, setStep] = useState(0), [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);

  const play = useCallback(() => {
    timers.current.forEach(clearTimeout);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStep(4); return; }
    setStep(0);
    setRun((n) => n + 1);
    timers.current = ([[1, 450], [2, 1100], [3, 2000], [4, 3050]] as const).map(([s, t]) => window.setTimeout(() => setStep(s), t));
  }, []);
  useEffect(() => {
    if (autoPlay) play();
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, [autoPlay, play]);
  useEffect(() => {
    if (step === 3) window.setTimeout(() => navigator.vibrate?.(12), 480);
    if (step === 4) tick("snap");
  }, [step]);

  const { w: W, h: H, pick, centre, distance: d } = data;
  const win = Math.min(H, W, Math.max(520, d * 4)), cx = Math.min(W - win / 2, Math.max(win / 2, (pick.x + centre.x) / 2)), cy = Math.min(H - win / 2, Math.max(win / 2, (pick.y + centre.y) / 2));
  const x0 = cx - win / 2, y0 = cy - win / 2, P = (v: number, o: number) => ((v - o) / win) * 100;
  const px = P(pick.x, x0), py = P(pick.y, y0), bx = P(centre.x, x0), by = P(centre.y, y0), done = step >= 4;

  return (
    <div className={`rv ${className}`} data-step={step} key={run}>
      {/* only for a pick that is really on the ball */}
      {done && d <= 10 ? <Confetti active /> : null}
      <div className="rv-pic" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {data.image ? <img src={data.image} alt="" style={{ width: `${(W / win) * 100}%`, height: `${(H / win) * 100}%`, left: `${(-x0 / win) * 100}%`, top: `${(-y0 / win) * 100}%` }} /> : null}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1={px} y1={py} x2={bx} y2={by} vectorEffect="non-scaling-stroke" /></svg>
        <i className="rv-ball" style={{ left: `${bx}%`, top: `${by}%` }} />
        <i className={`rv-pick${by < py ? " rv-under" : ""}`} style={{ left: `${px}%`, top: `${py}%` }}><b>You</b></i>
      </div>
      <div className="rv-say">
        <p className="rv-num"><CountUp value={d} decimals={1} play={done} duration={1200} /> px</p>
        <p className="rv-from">from the ball</p>
        <dl>
          {data.accuracy != null ? <div><dt>Accuracy</dt><dd><CountUp value={data.accuracy} decimals={1} play={done} duration={1200} delay={200} />%</dd></div> : null}
          {data.rank ? <div><dt>Place</dt><dd>{data.rank.rank} <small>of {data.rank.players}</small></dd></div> : null}
          {data.points != null ? <div><dt>Points</dt><dd>+<CountUp value={data.points} play={done} duration={1200} delay={300} /></dd></div> : null}
        </dl>
        <p className="sr-only" role="status">{done ? `Your pick was ${d.toFixed(1)} pixels from the judged ball centre.` : ""}</p>
        <div className="ax-rw rv-act"><ShareButton result={{ distance: d, title: title ?? data.label ?? "Where was the ball?", free: data.free }} /><button type="button" className="ax-lk" onClick={play}>Play it again</button></div>
      </div>
    </div>
  );
}

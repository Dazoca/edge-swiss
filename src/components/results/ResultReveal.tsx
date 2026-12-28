"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CountUp } from "@/components/motion/CountUp";
import { Confetti } from "@/components/motion/Confetti";
import { tick } from "@/lib/sound";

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
};

/**
 * Cinematic results reveal: photo dims → judged ball centre appears → your pin slides in →
 * distance, rank and points count up. Reusable; reduced motion shows the final state at once.
 */
export function ResultReveal({ data, autoPlay = true, className = "" }: { data: RevealData; autoPlay?: boolean; className?: string }) {
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);

  const play = useCallback(() => {
    timers.current.forEach(clearTimeout);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStep(4); return; }
    setStep(0);
    setRun((n) => n + 1);
    const at = [[1, 500], [2, 1500], [3, 2500], [4, 3600]] as const;
    timers.current = at.map(([s, t]) => window.setTimeout(() => setStep(s), t));
  }, []);

  useEffect(() => {
    if (autoPlay) play();
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, [autoPlay, play]);

  useEffect(() => {
    if (step === 3) navigator.vibrate?.(10);
    if (step === 4) tick("win");
  }, [step]);

  const { w: W, h: H, pick, centre } = data;
  const d = data.distance;
  const verdict = d <= 4 ? "Bullseye." : d <= 12 ? "Very close." : d <= 30 ? "In the neighbourhood." : d <= 90 ? "Off the mark." : "Miles off.";
  const win = Math.min(H, W, Math.max(900, d * 6));
  const cx = Math.min(W - win / 2, Math.max(win / 2, (pick.x + centre.x) / 2));
  const cy = Math.min(H - win / 2, Math.max(win / 2, (pick.y + centre.y) / 2));
  const x0 = cx - win / 2, y0 = cy - win / 2;
  const P = (v: number, o: number) => ((v - o) / win) * 100;
  const px = P(pick.x, x0), py = P(pick.y, y0), bx = P(centre.x, x0), by = P(centre.y, y0);

  return (
    <div className={`eg-reveal ${className}`} data-step={step} key={run}>
      {/* a bullseye/big score gets a burst; a near miss stays quiet */}
      {step >= 4 && (data.accuracy ?? 0) >= 70 ? <Confetti active /> : null}
      <div className="eg-reveal__stage" aria-hidden="true">
        {data.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.image} alt="" className="eg-reveal__img"
            style={{ width: `${(W / win) * 100}%`, height: `${(H / win) * 100}%`, left: `${(-x0 / win) * 100}%`, top: `${(-y0 / win) * 100}%` }} />
        )}
        <svg className="eg-reveal__line" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1={px} y1={py} x2={bx} y2={by} pathLength={1} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="eg-reveal__ball" style={{ left: `${bx}%`, top: `${by}%` }} />
        <span className="eg-reveal__pin" style={{ left: `${px}%`, top: `${py}%` }} />
      </div>
      <p className="eg-reveal__verdict" data-show={step >= 4} aria-hidden="true">{verdict}</p>
      <dl className="eg-reveal__stats">
        <div><dt>Distance from centre</dt><dd><CountUp value={d} decimals={1} play={step >= 4} duration={1200} /><small>px</small></dd></div>
        {data.rank ? <div><dt>Rank</dt><dd><CountUp value={data.rank.rank} play={step >= 4} duration={1000} delay={150} /><small>of {data.rank.players}</small></dd></div> : null}
        {data.points != null ? <div><dt>Points awarded</dt><dd>+<CountUp value={data.points} play={step >= 4} duration={1300} delay={300} /></dd></div> : null}
        {data.accuracy != null ? <div><dt>Accuracy</dt><dd><CountUp value={data.accuracy} decimals={1} play={step >= 4} duration={1200} delay={450} /><small>%</small></dd></div> : null}
      </dl>
      <p className="sr-only" role="status">{step >= 4 ? `Your pick was ${d.toFixed(1)} pixels from the judged ball centre.` : ""}</p>
      <button type="button" className="eg-reveal__replay" onClick={play}>Replay</button>
    </div>
  );
}

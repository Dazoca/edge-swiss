"use client";

import { useEffect, useState } from "react";

const UNITS = ["days", "hours", "min", "sec"] as const;
const two = (n: number) => String(n).padStart(2, "0");

/**
 * The time left to play, in the scoreboard numbers. It counts to the real closing time set for the round.
 * The server cannot know the visitor's second, so the numbers hold their space and appear once the page runs.
 */
export function HeroClock({ to, round, when }: { to: string; round: string; when: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let id = 0;
    const end = Date.parse(to), tick = () => { const t = Date.now(); setNow(t); if (t < end) id = window.setTimeout(tick, ((end - t) % 1000) + 15); };
    tick();
    return () => clearTimeout(id);
  }, [to]);
  const s = now === null ? 0 : Math.max(0, Math.floor((Date.parse(to) - now) / 1000)), over = now !== null && s === 0;
  const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  return (
    <div className="hc" aria-live="off" data-ready={now === null ? undefined : ""} data-last={s < 86400 && !over && now !== null ? "" : undefined}>
      <p>{over ? `${round} is closed` : `${round} closes ${when}`}</p>
      <div className="hc-row" aria-hidden="true">
        {parts.map((n, i) => (
          <div key={UNITS[i]}><b className="score">{two(n).split("").map((d, j) => <span key={j}><span key={d}>{d}</span></span>)}</b><i>{UNITS[i] === "days" && n === 1 ? "day" : UNITS[i]}</i></div>
        ))}
      </div>
    </div>
  );
}

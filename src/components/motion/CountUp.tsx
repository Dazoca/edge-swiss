"use client";

import { useEffect, useRef, useState } from "react";

/** Counts from zero to `value` once it scrolls into view (or when `play` turns true). */
export function CountUp({
  value,
  decimals = 0,
  duration = 1200,
  delay = 0,
  play,
  className,
  /** Count DOWN to the value from `from` instead of up from zero — the result-reveal tick-down. */
  downFrom,
}: {
  value: number;
  decimals?: number;
  duration?: number;
  delay?: number;
  /** Controlled start. Leave undefined to start when visible. */
  play?: boolean;
  className?: string;
  downFrom?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);
  const [seen, setSeen] = useState(false);
  const go = play ?? seen;

  useEffect(() => {
    if (play !== undefined || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [play]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(value);
    // Before it plays, show the real figure, never the countdown's start value: a
    // below-the-fold CountUp must not sit there showing 120.0 px.
    if (!go) return setShown(value);
    const start = downFrom ?? 0;
    let raf = 0;
    let t0 = 0;
    const step = (t: number) => {
      if (!t0) t0 = t + delay;
      const k = Math.min(1, Math.max(0, (t - t0) / duration));
      const v = start + (value - start) * (1 - Math.pow(1 - k, 4));
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    setShown(start);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [go, value, duration, delay, downFrom]);

  return (
    <span ref={ref} className={className} data-countup data-ready={shown === null ? undefined : "true"}>
      <span aria-hidden="true">{(shown ?? value).toFixed(decimals)}</span>
      <span className="sr-only">{value.toFixed(decimals)}</span>
    </span>
  );
}

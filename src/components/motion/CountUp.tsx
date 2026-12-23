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
}: {
  value: number;
  decimals?: number;
  duration?: number;
  delay?: number;
  /** Controlled start. Leave undefined to start when visible. */
  play?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<number | null>(null);
  const [seen, setSeen] = useState(false);
  const go = play ?? seen;
  const from = useRef(0);

  useEffect(() => {
    if (play !== undefined || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [play]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(value);
    if (!go) return setShown(0);
    let raf = 0;
    let t0 = 0;
    const step = (t: number) => {
      if (!t0) t0 = t + delay;
      const k = Math.min(1, Math.max(0, (t - t0) / duration));
      const v = from.current + (value - from.current) * (1 - Math.pow(1 - k, 4));
      setShown(v);
      if (k >= 1) from.current = value;
      if (k < 1) raf = requestAnimationFrame(step);
    };
    setShown(from.current);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [go, value, duration, delay]);

  return (
    <span ref={ref} className={className} data-countup data-ready={shown === null ? undefined : "true"}>
      <span aria-hidden="true">{(shown ?? value).toFixed(decimals)}</span>
      <span className="sr-only">{value.toFixed(decimals)}</span>
    </span>
  );
}

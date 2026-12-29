"use client";

import { useEffect, useRef } from "react";

/**
 * A headline whose letters get wider the closer they are to the ball. On a computer the ball is
 * the mouse. On a phone it rolls across once when the headline comes into view, or follows a
 * finger when `ball` is set. Screen readers get the plain words; reduced motion gets still type.
 */
export function PressTitle({ lines, as: As = "h1", className = "", ball = false }: { lines: { text: string; accent?: boolean }[]; as?: "h1" | "h2"; className?: string; ball?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-l]")), orb = el.querySelector<HTMLElement>(".press-ball");
    const width = letters.map(() => 88), hover = window.matchMedia("(hover: hover)").matches, ac = new AbortController(), on = { signal: ac.signal, passive: true } as const;
    let at: [number, number] | null = null, pos: [number, number] | null = null, raf = 0, seen = false, sweep = 0, idle = 0;

    const frame = (t: number) => {
      raf = 0;
      const b = el.getBoundingClientRect(), reach = Math.max(150, Math.min(b.width * 0.34, 420));
      let goal = at;
      if (!goal && ball) goal = [b.width * (0.42 + 0.4 * Math.cos(t / 1700)), b.height * (0.5 + 0.42 * Math.sin(t / 1100))];
      else if (!goal && !hover && sweep) { const k = (t - sweep) / 1700; if (k < 1) goal = [b.width * (k * 1.3 - 0.15), b.height * 0.5]; else sweep = 0; }
      pos = goal ? (pos ? [pos[0] + (goal[0] - pos[0]) * 0.14, pos[1] + (goal[1] - pos[1]) * 0.14] : goal) : null;
      if (orb && pos) orb.style.transform = `translate(${pos[0]}px,${pos[1]}px)`;
      const far = letters.map((l) => { if (!pos) return Infinity; const r = l.getBoundingClientRect(); return Math.hypot(r.left - b.left + r.width / 2 - pos[0], r.top - b.top + r.height / 2 - pos[1]); });
      let moving = false;
      letters.forEach((l, i) => {
        const k = Math.max(0, 1 - far[i] / reach), want = 88 + (ball && pos ? -18 : 0) + (ball ? 55 : 37) * k * k * (3 - 2 * k), step = (want - width[i]) * 0.17;
        if (Math.abs(step) > 0.05) { moving = true; width[i] += step; l.style.fontStretch = `${width[i].toFixed(1)}%`; }
      });
      idle = moving || goal ? 0 : idle + 1;
      if (seen && idle < 4) play();
    };
    const play = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); };
    const follow = (e: PointerEvent) => {
      if (e.pointerType === "touch" && !ball) return;
      const b = el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      at = x > -160 && y > -160 && x < b.width + 160 && y < b.height + 160 ? [x, y] : null;
      idle = 0;
      play();
    };
    window.addEventListener("pointermove", follow, on);
    if (ball) { window.addEventListener("pointerdown", follow, on); window.addEventListener("pointerup", (e) => { if (e.pointerType === "touch") at = null; }, on); window.addEventListener("pointercancel", () => { at = null; }, on); }
    const io = new IntersectionObserver((e) => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) { sweep = performance.now(); idle = 0; } play(); }, { threshold: 0.3 });
    io.observe(el);
    return () => { ac.abort(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [ball]);

  return (
    <As ref={ref as never} className={`press ${className}`} style={{ ["--c" as string]: Math.max(8, ...lines.map((l) => l.text.length)) }} aria-label={lines.map((l) => l.text).join(" ")}>
      {lines.map((l) => (
        <span key={l.text} className={`press-line${l.accent ? " press-accent" : ""}`} aria-hidden="true">
          {l.text.split(" ").map((w, i) => (
            <span key={i} className="press-word">{i ? "\u00a0" : ""}{Array.from(w).map((c, j) => <span key={j} data-l="">{c}</span>)}</span>
          ))}
        </span>
      ))}
      {ball ? <i className="press-ball" aria-hidden="true" /> : null}
    </As>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { ringsFor } from "@/lib/account";

/** A row of dots: the first `on` are filled. */
export function DotRow({ n, on = n }: { n: number; on?: number }) {
  return <span className="ax-ds" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} data-on={i < on ? "" : undefined} />)}</span>;
}

/** Overview, Tickets, Settings. */
export function AccountTabs({ current, tickets = 0 }: { current: "/account" | "/account/entries" | "/account/settings"; tickets?: number }) {
  const tabs = [["/account", "Overview"], ["/account/entries", "Tickets"], ["/account/settings", "Settings"]] as const;
  return (
    <nav className="ax-tabs" aria-label="Account">
      {tabs.map(([href, label]) => <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>{label}{href === "/account/entries" && tickets ? <b className="tabular" aria-label={`${tickets} in play`}>{tickets}</b> : null}</Link>)}
    </nav>
  );
}

/** Progress to the next level as a field of dots: big ones are done, small ones are still to come. */
export function LevelDots({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null), at = useRef(0);
  useEffect(() => {
    const cv = ref.current, k = cv?.getContext("2d");
    if (!cv || !k) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (px?: number, py?: number) => {
      const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return;
      if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
      const rows = w < 600 ? 6 : 7, s = h / rows, n = Math.floor(w / s), left = (w - n * s) / 2;
      k.setTransform(q, 0, 0, q, 0, 0);
      k.clearRect(0, 0, w, h);
      k.fillStyle = getComputedStyle(cv).color;
      k.beginPath();
      for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) {
        const cx = left + (x + 0.5) * s, cy = (y + 0.5) * s;
        const full = at.current <= 0 ? 0 : at.current >= 1 ? 1 : Math.max(0, Math.min(1, 0.5 + (at.current * n - x - 0.5 + Math.sin(y * 1.7 + x * 0.4) * 0.9) / 2.2));
        let r = s * (0.09 + 0.34 * full);
        if (px !== undefined && py !== undefined) r += s * 0.16 * Math.exp(-((cx - px) ** 2 + (cy - py) ** 2) / 2600);
        r = Math.min(s * 0.47, r);
        k.moveTo(cx + r, cy); k.arc(cx, cy, r, 0, 7);
      }
      k.fill();
    };
    let raf = 0;
    const from = at.current, t0 = performance.now();
    const step = (t: number) => {
      const a = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / 1100));
      at.current = from + (value - from) * (1 - (1 - a) ** 3);
      draw();
      if (a < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const ac = new AbortController(), on = { signal: ac.signal, passive: true } as const;
    if (!calm) {
      cv.addEventListener("pointermove", (e) => { const b = cv.getBoundingClientRect(); draw(e.clientX - b.left, e.clientY - b.top); }, on);
      cv.addEventListener("pointerleave", () => draw(), on);
    }
    const ro = new ResizeObserver(() => draw());
    ro.observe(cv);
    return () => { cancelAnimationFrame(raf); ac.abort(); ro.disconnect(); };
  }, [value]);
  return <canvas ref={ref} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} />;
}

const turn = (i: number) => (i * 137.508 * Math.PI) / 180;
export type TargetDot = { px: number; label?: string; me?: boolean };

/** The ball in the middle and picks at their true distance (square-root scale). The direction only spreads them out. */
export function DotTarget({ picks, title, hidden }: { picks: TargetDot[]; title: string; hidden?: boolean }) {
  const rings = ringsFor(picks.map((p) => p.px)), max = rings[rings.length - 1], at = (px: number) => 30 + Math.sqrt(px / max) * 250;
  return (
    <svg className="ax-target" viewBox="0 0 640 600" role="img" aria-label={title}>
      <g transform="translate(320 300)">
        {rings.map((r) => <g key={r}><circle r={at(r).toFixed(1)} fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".45" /><text y={(at(r) - 9).toFixed(1)} textAnchor="middle">{r} px</text></g>)}
        {picks.map((p, i) => {
          const a = turn(i + 2), x = +(Math.cos(a) * at(p.px)).toFixed(1), y = +(Math.sin(a) * at(p.px)).toFixed(1);
          return (
            <g key={i}>
              {p.me ? <line x2={x} y2={y} stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="0 12" /> : null}
              <circle cx={x} cy={y} r={p.me ? 17 : 12} className={p.me ? "ax-me" : undefined} />
              {p.label ? <text className="ax-tl" x={x + (x < 0 ? -26 : 26)} y={y + 8} textAnchor={x < 0 ? "end" : "start"}>{p.label}</text> : null}
            </g>
          );
        })}
        {hidden ? <text className="ax-q" y="28" textAnchor="middle">?</text> : <circle r="25" className="ax-ball" />}
      </g>
    </svg>
  );
}

export function Card({ tone = "", span, title, note, aside, className = "", children }: { tone?: "" | "aq" | "bl" | "li" | "te"; span: number; title: string; note?: ReactNode; aside?: ReactNode; className?: string; children?: ReactNode }) {
  return (
    <section className={`ax-c ${tone ? `ax-${tone}` : ""} ax-w${span} ${className}`} aria-label={title}>
      <div className="ax-top"><div><h2>{title}</h2>{note ? <p>{note}</p> : null}</div>{aside}</div>
      {children}
    </section>
  );
}

export function Switch({ on, onClick, disabled, label, children, testid }: { on: boolean; onClick: () => void; disabled?: boolean; label: string; children: ReactNode; testid?: string }) {
  return <button type="button" className="ax-sw" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onClick} data-testid={testid}><span><strong>{label}</strong><small>{children}</small></span><u aria-hidden="true" /></button>;
}

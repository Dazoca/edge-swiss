"use client";

import { useEffect, useRef } from "react";

type Piece = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; w: number; h: number; color: string; round: boolean };

const COLORS = ["#1ff0c8", "#1547ff", "#d4ff4a", "#eafff9", "#1547ff", "#eafff9"];

/**
 * A short confetti burst on a canvas — the celebration the results reveal never had.
 * Fires once when `active` goes true, runs ~1.6s, then cleans up. Off entirely under
 * reduced motion (the parent can also skip rendering it).
 */
export function Confetti({ active, origin = "center" }: { active: boolean; origin?: "center" | "top" }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.scale(dpr, dpr);

    const ox = W / 2;
    const oy = origin === "top" ? H * 0.18 : H * 0.42;
    const n = 90;
    const pieces: Piece[] = Array.from({ length: n }, () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9; // upward fan
      const sp = 7 + Math.random() * 11;
      return {
        x: ox, y: oy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        round: Math.random() < 0.25,
      };
    });

    let raf = 0, t0 = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(32, now - t0); t0 = now;
      ctx.clearRect(0, 0, W, H);
      for (const p of pieces) {
        p.vy += 0.00028 * dt * 60; // gravity
        p.vx *= 0.994; p.vy *= 0.994;
        p.x += p.vx * dt * 0.06; p.y += p.vy * dt * 0.06;
        p.rot += p.vr * dt * 0.06;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const stop = window.setTimeout(() => { cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); }, 2200);
    return () => { clearTimeout(stop); cancelAnimationFrame(raf); };
  }, [active, origin]);

  if (!active) return null;
  return <canvas ref={canvas} aria-hidden="true" className="edge-confetti" />;
}

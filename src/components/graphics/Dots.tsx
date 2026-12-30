"use client";

import { useEffect, useRef } from "react";

/** The dots behind a prize. They sit in a halftone around the prize and swell near the pointer. */
const watched = new WeakMap<HTMLCanvasElement, (x?: number, y?: number) => void>();
let lit: HTMLCanvasElement | null = null, listening = false;

function listen() {
  if (listening) return;
  listening = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const off = () => { if (lit) watched.get(lit)?.(); lit = null; };
  let raf = 0;
  document.addEventListener("pointermove", (e) => {
    const c = (e.target as Element).closest?.("[data-dots]")?.querySelector<HTMLCanvasElement>(":scope > canvas.dots") ?? null;
    if (lit && lit !== c) off();
    if (!c) return;
    lit = c;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { if (lit !== c) return; const b = c.getBoundingClientRect(); watched.get(c)?.(e.clientX - b.left, e.clientY - b.top); });
  }, { passive: true });
  for (const name of ["pointercancel", "pointerleave"]) document.addEventListener(name, off, { passive: true });
  document.addEventListener("pointerup", (e) => { if (e.pointerType === "touch") off(); }, { passive: true });
}

/** Put this first inside an element marked data-dots. Its colour is --d. `x` and `y` are the centre, as shares of the box. */
export function Dots({ x = 0.5, y = 0.4 }: { x?: number; y?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, k = cv?.getContext("2d");
    if (!cv || !k) return;
    const draw = (px?: number, py?: number) => {
      const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return;
      if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
      const gap = Math.max(12, Math.min(22, Math.min(w, h) / 17)), reach = Math.hypot(w, h) * 0.52, cx = w * x, cy = h * y;
      k.setTransform(q, 0, 0, q, 0, 0);
      k.clearRect(0, 0, w, h);
      k.fillStyle = getComputedStyle(cv).color;
      k.beginPath();
      for (let r = 0, b = gap / 2; b < h + gap; b += gap * 0.866, r++) for (let a = r % 2 ? gap : gap / 2; a < w + gap; a += gap) {
        let s = Math.max(0.07, 1 - Math.hypot(a - cx, (b - cy) * 1.08) / reach);
        s = s * s * 0.62;
        if (px !== undefined && py !== undefined) s += 0.42 * Math.exp(-((a - px) ** 2 + (b - py) ** 2) / 4232);
        const d = Math.min(0.52, s) * gap;
        if (d > 0.5) { k.moveTo(a + d, b); k.arc(a, b, d, 0, 7); }
      }
      k.fill();
    };
    watched.set(cv, draw);
    listen();
    const ro = new ResizeObserver(() => draw());
    ro.observe(cv);
    return () => { ro.disconnect(); watched.delete(cv); if (lit === cv) lit = null; };
  }, [x, y]);
  return <canvas ref={ref} className="dots" aria-hidden="true" />;
}

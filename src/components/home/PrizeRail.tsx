"use client";

import { useEffect, useRef } from "react";

/**
 * Phone prize rail. Horizontal drag moves the cards; vertical drag is always handed to the page.
 * Transform-based (GPU), rAF-throttled, with momentum + gentle card snapping after release.
 */
export function PrizeRail({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Phones render the prizes as a plain vertical list; no pan logic needed there.
    if (window.matchMedia("(max-width: 767.98px)").matches) return;
    const items = Array.from(el.children) as HTMLElement[];
    if (!items.length) return;

    let x = 0;            // current offset (0 = first card)
    let max = 0;
    let raf = 0;
    let vel = 0;
    let dragging = false;
    let axis: "x" | "y" | null = null;
    let startX = 0, startY = 0, startTx = 0, lastT = 0;

    const measure = () => {
      max = Math.max(0, el.scrollWidth - el.clientWidth);
      x = Math.min(0, Math.max(-max, x));
      paint();
    };
    const paint = () => {
      raf = 0;
      el.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      el.dispatchEvent(new CustomEvent("rail-progress", { detail: max > 0 ? -x / max : 0 }));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };

    const nearest = () => {
      // snap to card boundaries
      const lefts = items.map((it) => it.offsetLeft - items[0].offsetLeft);
      const t = -x;
      let best = lefts[0];
      for (const l of lefts) if (Math.abs(l - t) < Math.abs(best - t)) best = l;
      return -Math.min(max, best);
    };

    let settle = 0;
    const release = () => {
      const start = x;
      const target = nearest();
      const t0 = performance.now();
      const dur = 260;
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        x = start + (target - start) * e;
        paint();
        if (p < 1) settle = requestAnimationFrame(step);
      };
      cancelAnimationFrame(settle);
      settle = requestAnimationFrame(step);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      cancelAnimationFrame(settle);
      dragging = true; axis = null; vel = 0;
      startX = e.clientX; startY = e.clientY; startTx = x; lastT = performance.now();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (!axis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      if (axis === "x") {
        e.preventDefault();
        const next = Math.min(0, Math.max(-max, startTx + dx));
        const now = performance.now();
        const dt = Math.max(1, now - lastT);
        vel = (next - x) / dt * 16;
        x = next; lastT = now;
        schedule();
      }
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (axis === "x") {
        // small flick → carry past the snap point
        x = Math.min(0, Math.max(-max, x + Math.max(-120, Math.min(120, vel * 6))));
        release();
      }
      axis = null;
    };

    el.addEventListener("pointerdown", onDown, { passive: true });
    el.addEventListener("pointermove", onMove, { passive: false });
    el.addEventListener("pointerup", onUp, { passive: true });
    el.addEventListener("pointercancel", onUp, { passive: true });
    const onResize = () => { cancelAnimationFrame(settle); measure(); };
    window.addEventListener("resize", onResize);
    measure();

    return () => {
      cancelAnimationFrame(settle); cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", onResize);
      el.style.transform = "";
    };
  }, []);

  return (
    <ul ref={ref} className={className} aria-label="Prizes on offer">
      {children}
    </ul>
  );
}

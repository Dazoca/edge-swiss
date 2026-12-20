"use client";

import { useEffect, useRef } from "react";

/** Desktop pointer follower: a small square that opens into a frame over controls and a crosshair over images. The native cursor stays. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false;
    const loop = () => {
      x += (tx - x) * 0.24;
      y += (ty - y) * 0.24;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) { x = tx; y = ty; shown = true; }
      const t = e.target as Element;
      el.dataset.mode = !t.closest
        ? "dot"
        : t.closest("[data-xh-zone]")
          ? "off"
          : t.closest("canvas, .edge-reveal, .edge-pcard__ph, .edge-ph, .edge-search")
            ? "cross"
            : t.closest("a, button, [role='button'], [role='tab'], input, label, select")
              ? "link"
              : "dot";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const leave = () => { el.dataset.mode = "off"; };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} className="edge-cursor" data-mode="off" aria-hidden="true"><i /></div>;
}

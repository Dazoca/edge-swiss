"use client";

import { useEffect, useRef } from "react";

/**
 * Desktop pointer. Replaces the system cursor with a small square that becomes an arrow over links,
 * a crosshair over images and a bar over text fields. Touch devices and reduced motion keep the system cursor.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      root.classList.add("edge-cur");
      el.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      const t = e.target as Element;
      el.dataset.mode = !t.closest
        ? "dot"
        : t.closest("input:not([type='checkbox']):not([type='radio']), textarea")
          ? "text"
          : t.closest("a, button, [role='button'], [role='tab'], [role='radio'], input, label, select")
            ? "link"
            : t.closest("[data-xh-zone]")
              ? "off"
              : t.closest("canvas, .edge-reveal, .edge-field, .edge-pcard__ph, .edge-ph, .edge-search")
                ? "cross"
                : "dot";
    };
    const leave = () => { el.dataset.mode = "off"; };
    const down = () => { el.dataset.down = "true"; };
    const up = () => { delete el.dataset.down; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    root.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      root.removeEventListener("mouseleave", leave);
      root.classList.remove("edge-cur");
    };
  }, []);

  return <div ref={ref} className="edge-cursor" data-mode="off" aria-hidden="true"><i /></div>;
}

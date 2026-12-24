"use client";

import { useEffect, useRef } from "react";

/**
 * Phone prize rail. Horizontal drag moves the cards; vertical drag is always handed to the page.
 * No CSS scroll container, no scroll-snap: those were fighting the page scroll on iOS.
 */
export function PrizeRail({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(min-width: 768px)").matches) return;
    let startX = 0, startY = 0, baseLeft = 0, axis: "x" | "y" | null = null, down = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = true; axis = null; startX = e.clientX; startY = e.clientY; baseLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (!axis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      if (axis === "x") {
        el.scrollLeft = baseLeft - dx;
        e.preventDefault();
      }
    };
    const onUp = () => { down = false; axis = null; };

    el.addEventListener("pointerdown", onDown, { passive: true });
    el.addEventListener("pointermove", onMove, { passive: false });
    el.addEventListener("pointerup", onUp, { passive: true });
    el.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <ul ref={ref} className={className} aria-label="Prizes on offer">
      {children}
    </ul>
  );
}

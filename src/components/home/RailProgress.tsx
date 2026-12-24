"use client";

import { useEffect } from "react";

/** Fills the thin rule under the mobile prize rail as it is swiped. No-ops on desktop (rail not scrollable). */
export function RailProgress() {
  useEffect(() => {
    const rail = document.querySelector<HTMLElement>(".edge-prail");
    const rule = document.querySelector<HTMLElement>(".edge-rail-rule > span");
    if (!rail || !rule) return;
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const m = /translate3d\((-?[\d.]+)px/.exec(rail.style.transform || "");
      const off = m ? -parseFloat(m[1]) : 0;
      const p = max > 4 ? Math.min(1, Math.max(0, off / max)) : 0;
      const items = rail.children.length;
      const step = items > 1 ? 1 / (items - 1) : 1;
      // track the drag smoothly, easing toward the card steps
      rule.style.transition = "transform 120ms linear";
      rule.style.transform = "scaleX(" + Math.max(0.06, p).toFixed(3) + ")";
    };
    update();
    rail.addEventListener("rail-progress", update as EventListener);
    window.addEventListener("resize", update);
    return () => { rail.removeEventListener("rail-progress", update as EventListener); window.removeEventListener("resize", update); };
  }, []);
  return null;
}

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
      const p = max > 4 ? Math.min(1, Math.max(0, rail.scrollLeft / max)) : 0;
      // one card visible per step: 1/(n-1) of the track
      const items = rail.children.length;
      const step = items > 1 ? 1 / (items - 1) : 1;
      const snapped = max > 4 ? Math.round(p / step) * step : 0;
      rule.style.transform = "scaleX(" + Math.max(0.06, snapped).toFixed(3) + ")";
    };
    update();
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { rail.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return null;
}

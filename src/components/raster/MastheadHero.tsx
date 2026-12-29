"use client";

import { useEffect } from "react";

/** Marks the header while the full-bleed hero sits behind it, so the bar stays
 *  clear over the picture and only takes a fill once the page scrolls past it. */
export function MastheadHero() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>("header[data-masthead]");
    const hero = document.querySelector<HTMLElement>(".jol-match");
    if (!el || !hero) return;

    let built = false;
    const on = () => {
      const h = el.getBoundingClientRect().bottom;
      const r = hero.getBoundingClientRect();
      // a zero-height read means the canvas has not been sized yet: keep the last state
      if (r.height === 0) { if (!built) el.setAttribute("data-hero", ""); return; }
      built = true;
      // the hero still covers the header's band
      if (r.bottom > h) {
        el.setAttribute("data-hero", "");
        // the flat-nav ink rules key off data-nav; over the picture they must not match
        el.setAttribute("data-nav", "hero");
      } else {
        el.removeAttribute("data-hero");
        // hand the bar back to the adaptive ink (dark on the solid bone nav)
        if (el.getAttribute("data-nav") === "hero") el.setAttribute("data-nav", "dark");
      }
    };

    on();
    // the hero is built client-side (canvas sizing), so watch it as well
    const ro = new ResizeObserver(on);
    ro.observe(hero);
    ro.observe(el);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const t1 = setTimeout(on, 250);
    const t2 = setTimeout(on, 1200);

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);
  return null;
}

"use client";

import { useEffect } from "react";

/**
 * A quiet scroll link on the home hero: the film inside the figure drifts up a little
 * slower than the page as it leaves the viewport, so the transition from bone to film
 * feels continuous rather than a hard cut. One rAF-throttled scroll read, CSS transform
 * only, and nothing at all under reduced motion.
 */
export function HeroParallax() {
  useEffect(() => {
    const media = document.querySelector<HTMLElement>(".edge-hero-figure__media");
    const fig = document.querySelector<HTMLElement>(".edge-hero-figure");
    if (!media || !fig) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const frame = () => {
      raf = 0;
      const r = fig.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      // -1 → 1 across the figure's travel through the viewport
      const p = Math.min(1, Math.max(0, 1 - r.bottom / (r.height + vh)));
      media.style.transform = `translate3d(0, ${((p - 0.5) * 6).toFixed(2)}%, 0) scale(1.06)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}

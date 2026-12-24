"use client";

import { useEffect } from "react";

/** Publishes the sticky masthead's live height as --hdr-h on <html> so sticky bars can sit right under it.
 *  Also flips data-scrolled on the header once the page has moved, which turns it to glass. */
export function HeaderHeight() {
  useEffect(() => {
    const h = document.querySelector<HTMLElement>("[data-masthead]");
    if (!h) return;
    const set = () => document.documentElement.style.setProperty("--hdr-h", Math.round(h.getBoundingClientRect().height) + "px");
    set();
    const ro = new ResizeObserver(set);
    ro.observe(h);
    window.addEventListener("resize", set);

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => h.setAttribute("data-scrolled", window.scrollY > 8 ? "true" : "false"));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", set);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}

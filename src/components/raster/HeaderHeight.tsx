"use client";

import { useEffect } from "react";

/** Publishes the sticky masthead's live height as --hdr-h on <html> so sticky bars can sit right under it. */
export function HeaderHeight() {
  useEffect(() => {
    const h = document.querySelector<HTMLElement>("[data-masthead]");
    if (!h) return;
    const set = () => document.documentElement.style.setProperty("--hdr-h", Math.round(h.getBoundingClientRect().height) + "px");
    set();
    const ro = new ResizeObserver(set);
    ro.observe(h);
    window.addEventListener("resize", set);
    return () => { ro.disconnect(); window.removeEventListener("resize", set); };
  }, []);
  return null;
}

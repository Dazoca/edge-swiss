"use client";

import { useEffect } from "react";

/** Marks the header as scrolled so it can pick up a soft backdrop. Render-only, no UI. */
export function MastheadScroll() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>("header[data-masthead]");
    if (!el) return;
    const on = () => {
      if (window.scrollY > 24) el.setAttribute("data-scrolled", "");
      else el.removeAttribute("data-scrolled");
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return null;
}

"use client";

import { useEffect } from "react";

/**
 * The logo easter egg: five quick taps on the mark (within 1.5s) turns the cursor into a
 * crosshair for ten seconds and draws a hairline across the page, like a pitch marking.
 * Silent, harmless, and only for people who fidget with the logo.
 */
export function LogoEgg() {
  useEffect(() => {
    // There are two logo links (phone and desktop, one hidden by CSS): bind both.
    const links = Array.from(document.querySelectorAll<HTMLElement>("header a[aria-label='Edge Swiss home']"));
    if (!links.length) return;
    let taps: number[] = [];
    let timer = 0;
    let chip: HTMLElement | null = null;

    const fire = () => {
      taps = [];
      document.documentElement.classList.add("edge-egg");
      if (!chip) {
        chip = document.createElement("div");
        chip.className = "edge-egg-chip";
        chip.textContent = "Pitch marked";
        document.body.appendChild(chip);
        window.setTimeout(() => { chip?.remove(); chip = null; }, 3300);
      }
      window.setTimeout(() => document.documentElement.classList.remove("edge-egg"), 10000);
    };

    const onTap = () => {
      const now = performance.now();
      taps = taps.filter((t) => now - t < 1500);
      taps.push(now);
      if (taps.length >= 5) fire();
      window.clearTimeout(timer);
    };

    links.forEach((link) => link.addEventListener("pointerdown", onTap));
    return () => {
      links.forEach((link) => link.removeEventListener("pointerdown", onTap));
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}

"use client";

import { useEffect } from "react";

const SPOTS = ".kd-art img, .pn-art img, .wd-art img, .ax-p3 img, .ax-pz .ax-pic img";

/**
 * Prizes form out of dots: small holes over the picture grow until they join up. Only pictures of prizes.
 * It never touches a match photo. A picture waits until it is loaded and on screen, and is simply shown if anything is unsupported.
 */
export function DotIn() {
  useEffect(() => {
    const css = window.CSS;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("registerProperty" in css) || !css.supports("mask-image", "radial-gradient(#000, #000)")) return;
    const seen = new WeakSet<Element>();
    const form = (img: HTMLImageElement) => {
      img.removeAttribute("data-dots-wait");
      img.classList.add("dot-in");
      const end = () => img.classList.remove("dot-in");
      img.addEventListener("animationend", end, { once: true });
      window.setTimeout(end, 1600);
    };
    const go = (img: HTMLImageElement) => {
      if (img.complete && img.naturalWidth) return form(img);
      img.addEventListener("load", () => form(img), { once: true });
      img.addEventListener("error", () => img.removeAttribute("data-dots-wait"), { once: true });
    };
    const io = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { io.unobserve(e.target); go(e.target as HTMLImageElement); } }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    const look = () => document.querySelectorAll<HTMLImageElement>(SPOTS).forEach((img) => {
      if (seen.has(img)) return;
      seen.add(img);
      const b = img.getBoundingClientRect();
      /* already on screen and drawn: leave it, so nothing blinks out. Otherwise keep it back until it is reached. */
      if (img.complete && img.naturalWidth && b.top < window.innerHeight && b.bottom > 0) return form(img);
      img.setAttribute("data-dots-wait", "");
      io.observe(img);
    });
    look();
    let raf = 0;
    const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; look(); }); });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); io.disconnect(); cancelAnimationFrame(raf); document.querySelectorAll("[data-dots-wait]").forEach((i) => i.removeAttribute("data-dots-wait")); };
  }, []);
  return null;
}

"use client";

import { useEffect } from "react";

/**
 * Keeps the header transparent and flips its ink to suit whatever is behind it.
 *
 * The header floats over photos and video, so we cannot read a CSS colour: we sample
 * the actual pixels in a strip behind the header (image / video / poster), average
 * their luminance, and set data-nav="dark" | "light" on the <header>.
 * globals.css then turns the logo, links and buttons bone on a dark backdrop.
 */
export function MastheadAdaptive() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>("header[data-masthead]");
    if (!el) return;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let raf = 0;

    /** The media sitting in the header's band, if any (video, image, or a fill element). */
    const backdropMedia = (): CanvasImageSource | null => {
      const r = el.getBoundingClientRect();
      const x = window.innerWidth / 2;
      const y = el.offsetHeight / 2;
      const nodes = document.elementsFromPoint(x, y).filter((n) => !el.contains(n));
      for (const n of nodes) {
        if (n instanceof HTMLVideoElement && n.readyState >= 2 && n.videoWidth) return n;
        if (n instanceof HTMLImageElement && n.complete && n.naturalWidth) return n;
        const bg = getComputedStyle(n).backgroundImage;
        if (bg && bg.startsWith("url(")) {
          const im = new Image();
          im.src = bg.slice(5, -2).replace(/"/g, "");
          return im.complete && im.naturalWidth ? im : null;
        }
      }
      // A full-bleed hero film sits UNDER the header, so elementsFromPoint at the centre
      // hits our own logo and links and finds nothing. When the header floats over a
      // bleed hero, reach for that hero's video directly.
      const bleed = document.querySelector<HTMLElement>(".edge-hero-bleed, .edge-reveal-hero");
      if (bleed) {
        const v = bleed.querySelector<HTMLVideoElement>("video");
        if (v && v.readyState >= 2 && v.videoWidth) return v;
        // the poster tells us the same thing before the video has a frame
        const img = bleed.querySelector<HTMLImageElement>("img");
        if (img && img.complete && img.naturalWidth) return img;
        const p = v?.poster;
        if (p) {
          const im = new Image();
          im.src = p;
          return im.complete && im.naturalWidth ? im : null;
        }
      }
      void r;
      return null;
    };

    /** Luminosa fallback: the first opaque CSS colour behind the header. */
    const colourLum = (): number | null => {
      const y = el.offsetHeight / 2;
      const nodes = document.elementsFromPoint(window.innerWidth / 2, y).filter((n) => !el.contains(n));
      for (const n of nodes) {
        const c = getComputedStyle(n).backgroundColor;
        const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
        if (!m) continue;
        if (m[4] !== undefined && Number(m[4]) < 0.2) continue;
        return (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255;
      }
      return null;
    };

    const probe = () => {
      raf = 0;
      const media = backdropMedia();
      let lum: number | null = null;
      if (media && ctx) {
        const w = 64, h = 20;
        canvas.width = w;
        canvas.height = h;
        try {
          const srcW = media instanceof HTMLVideoElement ? media.videoWidth : (media as HTMLImageElement).naturalWidth || (media as HTMLCanvasElement).width;
          const srcH = media instanceof HTMLVideoElement ? media.videoHeight : (media as HTMLImageElement).naturalHeight || (media as HTMLCanvasElement).height;
          ctx.drawImage(media, 0, 0, srcW, srcH, 0, 0, w, h);
          const data = ctx.getImageData(0, 0, w, h).data;
          let sum = 0, n = 0;
          for (let i = 0; i < data.length; i += 4) {
            sum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
            n++;
          }
          if (n) lum = sum / n;
        } catch {
          lum = null;
        }
      }
      if (lum === null) lum = colourLum();
      if (lum === null) lum = 1;
      // the full-bleed picture owns the bar's ink while it is behind the header
      if (el.hasAttribute("data-hero")) return;
      el.setAttribute("data-nav", lum < 0.5 ? "dark" : "light");
    };

    const on = () => { if (!raf) raf = requestAnimationFrame(probe); };
    probe();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    // video frames change; sample a couple of times a second while it plays
    const t = setInterval(probe, 500);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      clearInterval(t);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}

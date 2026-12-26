"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * One scroll engine for the whole site. Server components opt in with attributes:
 *   data-sr            fade-rise on entering the viewport ("lines", "rule", "bar" variants in CSS)
 *   data-count="300000" data-prefix="R" data-decimals="0"   count up when seen
 *   data-parallax="0.12"  vertical drift relative to viewport centre
 *   data-drift="-0.35"    horizontal drift tied to scroll position
 * Reduced motion: everything is shown at rest, nothing moves.
 */
export function ScrollFX() {
  const path = usePathname();
  const bar = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const read = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = Array.from(document.querySelectorAll<HTMLElement>("[data-sr], [data-count]"));

    if (reduce || !("IntersectionObserver" in window)) {
      const show = () => document.querySelectorAll<HTMLElement>("[data-sr]:not([data-in]), [data-count]:not([data-in])").forEach((el) => el.setAttribute("data-in", "true"));
      show();
      const mo = new MutationObserver(show);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    const fmt = (n: number, d: number) =>
      n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

    const count = (el: HTMLElement) => {
      const end = Number(el.dataset.count);
      if (!Number.isFinite(end)) return;
      const d = Number(el.dataset.decimals ?? 0);
      const pre = el.dataset.prefix ?? "";
      const suf = el.dataset.suffix ?? "";
      const t0 = performance.now();
      const dur = 1400;
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 4);
        el.textContent = `${pre}${fmt(end * e, d)}${suf}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.setAttribute("data-in", "true");
          if (el.dataset.count) count(el);
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    seen.forEach((el) => io.observe(el));

    // The prize grid rises in once, as a staggered block. Watch the grid itself so the
    // stagger starts when the first row appears, not when each card does.
    const grids = Array.from(document.querySelectorAll<HTMLElement>("[data-grid-reveal]:not([data-in])"));
    const go = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).setAttribute("data-in", "true");
          go.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );
    grids.forEach((el) => go.observe(el));
    // grids mounted later (filters change the list)
    const gridTracked = new WeakSet<Element>(grids);
    // Pick up nodes mounted after this effect (client-rendered / suspended sections).
    const tracked = new WeakSet<Element>(seen);
    const mo = new MutationObserver(() => {
      document.querySelectorAll<HTMLElement>("[data-sr]:not([data-in]), [data-count]:not([data-in])").forEach((el) => {
        if (tracked.has(el)) return;
        tracked.add(el);
        io.observe(el);
      });
      document.querySelectorAll<HTMLElement>("[data-grid-reveal]:not([data-in])").forEach((el) => {
        if (gridTracked.has(el)) return;
        gridTracked.add(el);
        go.observe(el);
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Colour fields slide into scale as they enter the viewport: a camera move, not a cut.
    const fields = Array.from(document.querySelectorAll<HTMLElement>(".field-ink, .field-cobalt, .field-lime, .field-lilac, .field-signal"));
    const fio = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).setAttribute("data-in", "true");
          fio.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );
    fields.forEach((el) => fio.observe(el));

    const par = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));    const drift = Array.from(document.querySelectorAll<HTMLElement>("[data-drift]"));
    const secs = Array.from(document.querySelectorAll<HTMLElement>("section"));
    let raf = 0;
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      let idx = -1;
      let prog = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      for (let i = 0; i < secs.length; i++) {
        const r = secs[i].getBoundingClientRect();
        if (r.top > vh / 2) break;
        idx = i;
        prog = r.height > 0 ? Math.min(1, Math.max(0, (vh / 2 - r.top) / r.height)) : 0;
      }
      if (fill.current) fill.current.style.clipPath = `inset(0 0 ${((1 - prog) * 100).toFixed(2)}% 0)`;
      if (read.current) {
        read.current.style.transform = `translate3d(0, ${(prog * (vh - 96)).toFixed(1)}px, 0)`;
        read.current.textContent = idx < 0 ? "" : `${String(Math.round(prog * 100)).padStart(3, "0")}%`;
      }
      for (const el of par) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const off = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0, ${(-off * Number(el.dataset.parallax)).toFixed(1)}px, 0)`;
      }
      for (const el of drift) {
        const host = el.parentElement ?? el;
        const r = host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        el.style.transform = `translate3d(${((r.top - vh) * Number(el.dataset.drift)).toFixed(1)}px, 0, 0)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      go.disconnect();
      fio.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [path]);

  return (
    <>
      <div className="edge-progress" aria-hidden="true">
        <span ref={bar} />
      </div>
      <div className="edge-ruler" aria-hidden="true">
        <span ref={fill} className="edge-ruler__fill" />
        <span ref={read} className="edge-ruler__read" />
      </div>
    </>
  );
}

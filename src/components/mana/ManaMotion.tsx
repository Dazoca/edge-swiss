"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Mana scroll-reveal + hero parallax, one engine for every Mana page.
 *
 *  [data-mana-reveal]                      fade + rise 24px, 500ms cubic-bezier(0.22,1,0.36,1)
 *  [data-mana-reveal] > [data-mana-stagger] children get an extra 60ms delay each
 *  [data-mana-drift="12"]                  SVG motif drifting on scroll (translate3d only, rAF, throttled)
 *  [data-mana-tilt]                        pointer-driven lerp tilt (max 6px), springless
 *
 * Everything is transform/opacity only. Reduced motion shows everything at rest and animates nothing.
 */
export function ManaMotion() {
  const path = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealables = () => Array.from(document.querySelectorAll<HTMLElement>("[data-mana-reveal]:not([data-mana-in])"));

    if (reduce || !("IntersectionObserver" in window)) {
      const show = () => document.querySelectorAll<HTMLElement>("[data-mana-reveal]").forEach((el) => el.setAttribute("data-mana-in", "true"));
      show();
      const mo = new MutationObserver(show);
      mo.observe(document.body, { childList: true, subtree: true });
      return () => mo.disconnect();
    }

    // ---- stagger: index the revealable children inside a grouped reveal
    document.querySelectorAll<HTMLElement>("[data-mana-reveal]").forEach((root) => {
      const kids = root.querySelectorAll<HTMLElement>(":scope > [data-mana-stagger]");
      kids.forEach((kid, i) => kid.style.setProperty("--mana-stagger", `${i * 60}ms`));
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.setAttribute("data-mana-in", "true");
          const kids = el.querySelectorAll<HTMLElement>(":scope > [data-mana-stagger]");
          kids.forEach((kid, i) => {
            kid.style.setProperty("--mana-stagger", `${i * 60}ms`);
            kid.setAttribute("data-mana-in", "true");
          });
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    revealables().forEach((el) => io.observe(el));

    // Sections mounted after the first effect (suspended grids, filtered cards).
    const tracked = new WeakSet<Element>();
    const track = () => {
      revealables().forEach((el) => {
        if (tracked.has(el)) return;
        tracked.add(el);
        io.observe(el);
      });
    };
    track();
    const mo = new MutationObserver(track);
    mo.observe(document.body, { childList: true, subtree: true });

    // ---- scroll-linked drift for the hero motifs (throttled to one rAF per frame)
    const drifts = Array.from(document.querySelectorAll<HTMLElement>("[data-mana-drift]"));
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      raf = 0;
      if (now - last < 16) {
        raf = requestAnimationFrame(frame);
        return;
      }
      last = now;
      const vh = window.innerHeight;
      for (const el of drifts) {
        const host = (el.closest("[data-mana-stage]") as HTMLElement) ?? el.parentElement;
        if (!host) continue;
        const r = host.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) continue;
        const speed = Number(el.dataset.manaDrift ?? 0);
        const off = (r.top - vh) * speed;
        el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    if (drifts.length) {
      frame(performance.now());
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }

    // ---- pointer tilt: lerp toward max ±6px, springless
    const tilts = Array.from(document.querySelectorAll<HTMLElement>("[data-mana-tilt]"));
    const state = new Map<HTMLElement, { x: number; y: number; tx: number; ty: number }>();
    let tiltRaf = 0;
    const runTilt = () => {
      tiltRaf = 0;
      for (const el of tilts) {
        const s = state.get(el);
        if (!s) continue;
        s.x += (s.tx - s.x) * 0.08;
        s.y += (s.ty - s.y) * 0.08;
        const done = Math.abs(s.tx - s.x) < 0.05 && Math.abs(s.ty - s.y) < 0.05;
        el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(-3.2deg)`;
        if (!done) tiltRaf = requestAnimationFrame(runTilt);
      }
    };
    const kick = () => {
      if (!tiltRaf) tiltRaf = requestAnimationFrame(runTilt);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const host = document.querySelector<HTMLElement>("[data-mana-stage]");
      if (!host) return;
      const r = host.getBoundingClientRect();
      if (e.clientY < r.top - 80 || e.clientY > r.bottom + 80) return;
      for (const el of tilts) {
        const s = state.get(el) ?? { x: 0, y: 0, tx: 0, ty: 0 };
        const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        s.tx = Math.max(-6, Math.min(6, nx * 6));
        s.ty = Math.max(-6, Math.min(6, ny * 6));
        state.set(el, s);
      }
      kick();
    };
    const onLeave = () => {
      for (const el of tilts) {
        const s = state.get(el) ?? { x: 0, y: 0, tx: 0, ty: 0 };
        s.tx = 0;
        s.ty = 0;
        state.set(el, s);
      }
      kick();
    };
    if (tilts.length) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerleave", onLeave, { passive: true });
      window.addEventListener("blur", onLeave);
    }

    return () => {
      io.disconnect();
      mo.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (tiltRaf) cancelAnimationFrame(tiltRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [path]);

  return null;
}

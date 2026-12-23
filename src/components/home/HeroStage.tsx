"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Page mode for the home hero. Adds html[data-hero-page] only while mounted so the sticky
 * masthead can start transparent over the film, then switch to the ivory bar once scrolled past it.
 * Sets html[data-hero-off]="true" when the hero has left the viewport.
 */
export function HeroStage({ children, id }: { children: ReactNode; id?: string }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const doc = document.documentElement;
    doc.setAttribute("data-hero-page", "true");
    const mark = () => {
      const h = el.getBoundingClientRect().height;
      const past = window.scrollY > Math.max(120, h - 96);
      doc.setAttribute("data-hero-off", past ? "true" : "false");
    };
    mark();
    const io = new IntersectionObserver(mark, { threshold: [0, 1] });
    io.observe(el);
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; mark(); });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      doc.removeAttribute("data-hero-page");
      doc.removeAttribute("data-hero-off");
    };
  }, []);

  return (
    <section ref={ref} id={id} className="edge-hero-stage" aria-label="Edge Swiss">
      {children}
    </section>
  );
}

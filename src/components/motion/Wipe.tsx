"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const COLOUR: Record<string, string> = { aqua: "#1ff0c8", blue: "#1547ff", lime: "#d4ff4a", teal: "#123d49", night: "#0d0d0e" };

/**
 * Page change for links marked data-ball="colour": a ball of that colour opens from where you
 * pressed until it fills the screen, and the next page, in the same colour, is already inside it.
 */
export function Wipe() {
  const path = usePathname(), router = useRouter();
  const el = useRef<HTMLDivElement>(null), busy = useRef(false), timer = useRef(0);

  const lift = (ms: number) => {
    const o = el.current;
    if (!o || !busy.current) return;
    busy.current = false;
    window.clearTimeout(timer.current);
    o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, delay: 60, easing: "ease-out", fill: "forwards" }).onfinish = () => { o.getAnimations().forEach((a) => a.cancel()); o.style.display = "none"; };
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { lift(320); }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((e.target as Element).closest?.("button")) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[data-ball]"), o = el.current, href = a?.getAttribute("href");
      if (!a || !o || !href || busy.current || href === window.location.pathname) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      busy.current = true;
      router.prefetch(href);
      const r = a.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
      o.style.background = COLOUR[a.dataset.ball ?? ""] ?? COLOUR.aqua;
      o.style.display = "block";
      o.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration: 520, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" }).onfinish = () => router.push(href);
      timer.current = window.setTimeout(() => lift(200), 6000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return <div ref={el} className="edge-wipe" aria-hidden="true" style={{ display: "none" }} />;
}

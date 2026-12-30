"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const COLOUR: Record<string, string> = { aqua: "#1ff0c8", blue: "#1547ff", lime: "#d4ff4a", teal: "#123d49", night: "#0d0d0e" };

/**
 * Page change. Links marked data-ball="colour" open a ball of that colour from where you pressed, and the
 * next page is already inside it. Menu, tab bar and footer links do the same faster, in black with a lime edge.
 * Buying steps change at once. If a page is slow, the ball bounces until it is there.
 */
export function Wipe() {
  const path = usePathname(), router = useRouter();
  const el = useRef<HTMLDivElement>(null), rim = useRef<HTMLDivElement>(null), busy = useRef(false), timer = useRef(0);

  const lift = (ms: number) => {
    const o = el.current;
    if (!o || !busy.current) return;
    busy.current = false;
    window.clearTimeout(timer.current);
    if (rim.current) rim.current.style.display = "none";
    o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, delay: 60, easing: "ease-out", fill: "forwards" }).onfinish = () => { o.getAnimations().forEach((a) => a.cancel()); o.style.display = "none"; };
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { lift(320); }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((e.target as Element).closest?.("button")) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[data-ball], .tb a, .mn a, .ft a, header nav a, header a[aria-label='Edge Swiss home']"), o = el.current, href = a?.getAttribute("href");
      const main = !!a && !a.dataset.ball;
      if (main && (!href?.startsWith("/") || /^\/(play|cart|checkout)/.test(href) || a?.target)) return;
      if (!a || !o || !href || busy.current || href === window.location.pathname) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      busy.current = true;
      router.prefetch(href);
      const r = a.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
      const time = { duration: main ? 340 : 520, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" } as const;
      o.style.background = main ? COLOUR.night : COLOUR[a.dataset.ball ?? ""] ?? COLOUR.aqua;
      o.style.display = "block";
      if (main && rim.current) { rim.current.style.display = "block"; rim.current.animate([{ clipPath: `circle(12px at ${x}px ${y}px)` }, { clipPath: `circle(${R + 90}px at ${x}px ${y}px)` }], time); }
      o.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], time).onfinish = () => router.push(href);
      timer.current = window.setTimeout(() => lift(200), 6000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return <><div ref={rim} className="edge-wipe edge-wipe--rim" aria-hidden="true" style={{ display: "none" }} /><div ref={el} className="edge-wipe" aria-hidden="true" style={{ display: "none" }}><i /></div></>;
}

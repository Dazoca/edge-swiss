"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const TONES: Record<string, [string, string]> = {
  cobalt: ["#0b0f1f", "#f7f3ea"],
  lilac: ["#0b0f1f", "#f7f3ea"],
  lime: ["#0b0f1f", "#f7f3ea"],
  signal: ["#2f4bff", "#ffffff"],
  ink: ["#0b0f1f", "#f7f3ea"],
};
const EASE = "cubic-bezier(0.7, 0, 0.2, 1)";

/** Page change for links marked data-wipe="tone": the link's own colour opens from its frame to fill the screen, then lifts off the next page. */
export function Wipe() {
  const path = usePathname();
  const router = useRouter();
  const el = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const timer = useRef(0);

  const hide = () => {
    const o = el.current;
    if (!o) return;
    busy.current = false;
    window.clearTimeout(timer.current);
    o.getAnimations().forEach((a) => a.cancel());
    o.style.display = "none";
  };

  useEffect(() => {
    const o = el.current;
    if (!o || !busy.current) return;
    const a = o.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 100% 0)" }], { duration: 620, delay: 140, easing: EASE, fill: "forwards" });
    a.onfinish = hide;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>("a[data-wipe]");
      const o = el.current;
      if (!a || !o || busy.current) return;
      const href = a.getAttribute("href");
      if (!href || href === window.location.pathname) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      busy.current = true;
      const [bg, fg] = TONES[a.dataset.wipe ?? ""] ?? TONES.ink;
      const r = a.getBoundingClientRect();
      o.style.background = bg;
      o.style.color = fg;
      o.style.display = "flex";
      if (word.current) word.current.textContent = a.dataset.wipeWord ?? "";
      const from = `inset(${Math.max(0, r.top)}px ${Math.max(0, window.innerWidth - r.right)}px ${Math.max(0, window.innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`;
      const anim = o.animate([{ clipPath: from }, { clipPath: "inset(0px 0px 0px 0px)" }], { duration: 520, easing: EASE, fill: "forwards" });
      anim.onfinish = () => router.push(href);
      timer.current = window.setTimeout(hide, 5000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <div ref={el} className="edge-wipe" aria-hidden="true" style={{ display: "none" }}>
      <span ref={word} />
    </div>
  );
}

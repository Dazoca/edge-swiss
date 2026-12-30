"use client";

import { useEffect, useRef } from "react";

/**
 * The pointer on a computer is the ball. It sits exactly where the mouse is, opens into a ring over
 * anything you can press, and is a bar over text fields. Touch and reduced motion keep the system pointer.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement, ac = new AbortController(), on = { signal: ac.signal, passive: true } as const;
    const mode = (t: Element) =>
      !t.closest ? "ball"
        : t.closest("input:not([type='checkbox']):not([type='radio']), textarea") ? "text"
          : t.closest("[data-xh-zone]") ? "off"
            : t.closest("a, button, summary, [role='button'], [role='tab'], [role='radio'], [role='switch'], input, label, select") ? "link"
              : t.closest(".fb-pic, .gm-stage, .lost") ? "off" : "ball";
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      root.classList.add("edge-cur");
      el.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      const m = mode(e.target as Element);
      if (el.dataset.mode !== m) el.dataset.mode = m;
      root.classList.toggle("edge-cur-own", m === "off");
    }, on);
    window.addEventListener("pointerdown", () => { el.dataset.down = "true"; }, on);
    window.addEventListener("pointerup", () => { delete el.dataset.down; }, on);
    root.addEventListener("mouseleave", () => { el.dataset.mode = "off"; }, on);
    return () => { ac.abort(); root.classList.remove("edge-cur", "edge-cur-own"); };
  }, []);
  return <div ref={ref} className="edge-cursor" data-mode="off" aria-hidden="true"><i /></div>;
}

"use client";

import { useEffect, useRef } from "react";

/**
 * The Jol Stack: spinning drums that carry the headline facts (prize, worth, winner).
 * Uses the Jol design-system behaviour in /public/jol/jol.js (Jol.stack).
 */
export function JolStack() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let cleanup: (() => void) | null = null;

    const boot = () => {
      const Jol = (window as unknown as { Jol?: { stack: (c: HTMLCanvasElement, drums: unknown[]) => { spin: () => void; set: (d: unknown[]) => void } } }).Jol;
      if (!Jol || !canvas) return;
      const stack = Jol.stack(canvas, [
        { text: "Vespa", bg: "jacaranda", fg: "plum", cap: "jacaranda", h: 1.2, r: 0.78, speed: 0.3 },
        { pattern: "check", bg: "white", fg: "plum", cap: "protea", h: 0.7, r: 0.94, speed: -0.5 },
        { text: "Worth R115,000", bg: "mielie", fg: "plum", cap: "mielie", h: 1.4, r: 1, speed: 0.24 },
      ]);
      stack.spin();
      cleanup = () => {};
    };

    if ((window as unknown as { Jol?: unknown }).Jol) boot();
    else {
      const s = document.createElement("script");
      s.src = "/jol/jol.js";
      s.onload = () => boot();
      document.body.appendChild(s);
    }
    return () => { if (cleanup) cleanup(); };
  }, []);

  return (
    <canvas
      ref={ref}
      className="jol-stack"
      role="img"
      aria-label="Spinning drums that read Vespa and Worth R115,000"
      style={{ height: "52%", width: "100%" }}
    />
  );
}

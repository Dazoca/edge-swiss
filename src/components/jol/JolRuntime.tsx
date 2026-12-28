"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    Jol?: {
      start: (root?: Document | Element) => void;
      stack: (canvas: HTMLCanvasElement, drums: unknown[]) => { spin: () => void };
      tear: (el: Element, done?: () => void) => void;
      count: (el: Element) => void;
    };
  }
}

/**
 * The Jol behaviour (public/jol/jol.js) is a plain script that sets window.Jol.
 * This loads it once on the client and starts it after the markup is on the page:
 * the tape, the countdown, the jumping letters and the count-up numbers.
 * The Stack is started with the drums the page passes in `data-drums`.
 */
export function JolRuntime() {
  useEffect(() => {
    let started = false;

    const run = () => {
      const J = window.Jol;
      if (!J || started) return;
      started = true;
      J.start(document);

      const canvas = document.getElementById("jol-stack") as HTMLCanvasElement | null;
      if (canvas && canvas.dataset.drums) {
        try {
          J.stack(canvas, JSON.parse(canvas.dataset.drums));
        } catch {
          /* the drums are decoration; fail softly */
        }
      }
    };

    if (window.Jol) {
      run();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-jol]');
    if (existing) {
      existing.addEventListener("load", run);
      return () => existing.removeEventListener("load", run);
    }

    const script = document.createElement("script");
    script.src = "/jol/jol.js";
    script.async = true;
    script.dataset.jol = "1";
    script.addEventListener("load", run);
    document.body.appendChild(script);

    return () => script.removeEventListener("load", run);
  }, []);

  return null;
}

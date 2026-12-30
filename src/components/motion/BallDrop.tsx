"use client";

import { useEffect } from "react";

/** Once per visit: the ball falls into the page, bounces, and hops into the middle of the logo. It never blocks a tap. */
export function BallDrop() {
  useEffect(() => {
    try { if (sessionStorage.getItem("edge-ball")) return; sessionStorage.setItem("edge-ball", "1"); } catch { return; }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden || window.scrollY > 40) return;
    const home = Array.from(document.querySelectorAll<SVGCircleElement>("header .edge-logo circle")).find((c) => c.getBoundingClientRect().width > 0);
    if (!home) return;
    const b = home.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, S = 30, end = b.width / S, floor = Math.min(window.innerHeight * 0.42, 380), from = Math.min(x + Math.min(220, window.innerWidth * 0.4), window.innerWidth - 40);
    const ball = document.createElement("i");
    ball.className = "ball-drop";
    ball.setAttribute("aria-hidden", "true");
    document.body.appendChild(ball);
    home.style.opacity = "0";
    const at = (px: number, py: number, sx = 1, sy = sx) => `translate(${px}px,${py}px) scale(${sx},${sy})`, mid = (x + from) / 2;
    const a = ball.animate([
      { transform: at(from, -50), easing: "cubic-bezier(.5,0,.9,.6)" },
      { transform: at(from, floor, 1.25, 0.75), offset: 0.3, easing: "cubic-bezier(.1,.5,.4,1)" },
      { transform: at(mid + (from - mid) * 0.4, floor - 130), offset: 0.52, easing: "cubic-bezier(.6,0,.9,.5)" },
      { transform: at(mid, floor - 10, 1.18, 0.82), offset: 0.7, easing: "cubic-bezier(.1,.6,.4,1)" },
      { transform: at(x, y, end) },
    ], { duration: 1250, fill: "forwards" });
    const done = () => { ball.remove(); home.style.opacity = ""; home.animate([{ transform: "scale(1)" }, { transform: "scale(1.7)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.2,1.6,.4,1)" }); };
    a.onfinish = done;
    return () => { a.onfinish = null; a.cancel(); ball.remove(); home.style.opacity = ""; };
  }, []);
  return null;
}

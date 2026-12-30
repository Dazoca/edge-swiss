"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

/** The error page: a field of dots with the ball hidden in it. Every tap shows how far off you are, and the dots nearby light up. */
export function LostBall() {
  const ref = useRef<HTMLCanvasElement>(null), taps = useRef<[number, number][]>([]), ball = useRef<[number, number]>([0.5, 0.5]), draw = useRef<() => void>(() => {});
  const [far, setFar] = useState<number | null>(null), [n, setN] = useState(0), found = far === 0;
  const hide = () => { ball.current = [0.1 + Math.random() * 0.8, 0.14 + Math.random() * 0.72]; };

  useEffect(() => {
    const cv = ref.current, k = cv?.getContext("2d");
    if (!cv || !k) return;
    hide();
    draw.current = () => {
      const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, window.devicePixelRatio || 1), gap = Math.max(18, Math.min(30, w / 34)), cs = getComputedStyle(cv);
      if (!w) return;
      cv.width = Math.round(w * q); cv.height = Math.round(h * q);
      k.setTransform(q, 0, 0, q, 0, 0);
      const last = taps.current[taps.current.length - 1], [bx, by] = [ball.current[0] * w, ball.current[1] * h], hit = cv.dataset.found === "";
      for (let y = gap / 2, j = 0; y < h; y += gap * 0.866, j++) for (let x = j % 2 ? gap : gap / 2; x < w; x += gap) {
        const lit = last ? Math.exp(-((x - last[0] * w) ** 2 + (y - last[1] * h) ** 2) / 5200) : 0, warm = last ? Math.max(0, 1 - Math.hypot(last[0] * w - bx, last[1] * h - by) / (Math.hypot(w, h) * 0.6)) : 0;
        k.fillStyle = lit > 0.12 ? (warm > 0.8 ? "#d4ff4a" : warm > 0.5 ? "#1ff0c8" : "#1547ff") : cs.color;
        k.beginPath(); k.arc(x, y, gap * (0.12 + 0.34 * lit), 0, 7); k.fill();
      }
      if (hit) { for (const [r, c] of [[38, "#0d0d0e"], [28, "#d4ff4a"]] as const) { k.fillStyle = c; k.beginPath(); k.arc(bx, by, r, 0, 7); k.fill(); } }
    };
    draw.current();
    const ro = new ResizeObserver(() => draw.current());
    ro.observe(cv);
    return () => ro.disconnect();
  }, []);

  const tap = (x: number, y: number) => {
    const cv = ref.current;
    if (!cv || found) return;
    taps.current.push([x, y]);
    const d = Math.round(Math.hypot((x - ball.current[0]) * cv.clientWidth, (y - ball.current[1]) * cv.clientHeight)), hit = d <= 34;
    if (hit) cv.dataset.found = "";
    setN(taps.current.length); setFar(hit ? 0 : d); draw.current();
  };
  const again = () => { taps.current = []; delete ref.current?.dataset.found; hide(); setFar(null); setN(0); draw.current(); };

  return (
    <div className="lost">
      <button type="button" className="lost-field" aria-label="A field of dots with a ball hidden in it. Tap to look for it." onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); if (e.clientX || e.clientY) tap((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); else tap(Math.random(), Math.random()); }}><canvas ref={ref} aria-hidden="true" /></button>
      <div className="ax-rw">
        <p role="status">{far === null ? "It is in these dots somewhere. Tap to look." : found ? `Found it, in ${n} ${n === 1 ? "tap" : "taps"}.` : <><b className="score">{far}</b> px away</>}</p>
        {found ? <button type="button" className="ax-lk" onClick={again}>Hide it again</button> : null}
        <Link href="/prizes" className="ax-btn">See the prizes</Link><Link href="/" className="ax-lk">Home</Link>
      </div>
    </div>
  );
}

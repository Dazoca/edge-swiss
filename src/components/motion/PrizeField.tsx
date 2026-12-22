"use client";

import { useEffect, useRef } from "react";
import { Brackets } from "@/components/graphics/Brackets";

export type FieldTone = "cobalt" | "lilac" | "ink" | "lime" | "signal";

/**
 * Prize panel: a flat colour field, a poster word, and a Spot the Ball crosshair
 * that follows the pointer and reads out image coordinates. When no pointer is
 * over it, the crosshair wanders on its own. Takes a photograph when one exists.
 */
export function PrizeField({
  tone,
  cat,
  word,
  left,
  right,
  src,
  alt,
  ratio = "4 / 5",
  imageWidth = 3200,
  imageHeight = 2133,
}: {
  tone: FieldTone;
  cat?: string;
  word: string;
  left?: string;
  right?: string;
  src?: string;
  alt: string;
  ratio?: string;
  imageWidth?: number;
  imageHeight?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const read = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = { x: 0.62, y: 0.4 };
    const ptr = { x: 0.62, y: 0.4, on: false };
    let raf = 0;
    let visible = false;
    const seed = Math.random() * 10;

    const paint = () => {
      el.style.setProperty("--x", cur.x.toFixed(4));
      el.style.setProperty("--y", cur.y.toFixed(4));
      if (read.current) {
        const px = String(Math.round(cur.x * imageWidth)).padStart(4, "0");
        const py = String(Math.round(cur.y * imageHeight)).padStart(4, "0");
        read.current.textContent = `X ${px} · Y ${py}`;
      }
    };
    const loop = (t: number) => {
      const s = t / 1000 + seed;
      const tx = ptr.on ? ptr.x : 0.5 + 0.3 * Math.sin(s * 0.42);
      const ty = ptr.on ? ptr.y : 0.42 + 0.24 * Math.sin(s * 0.31 + 1.3);
      const k = ptr.on ? 0.18 : 0.04;
      cur.x += (tx - cur.x) * k;
      cur.y += (ty - cur.y) * k;
      paint();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    paint();
    if (reduce) return;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(el);

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ptr.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      ptr.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      ptr.on = true;
    };
    const leave = () => {
      ptr.on = false;
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [imageWidth, imageHeight]);

  const size = Math.min(58, 150 / Math.max(3, word.length));

  return (
    <div
      ref={root}
      role="img"
      aria-label={alt}
      className={`edge-field field-${tone}${src ? " has-photo" : cat ? ` cat-${cat} cat-tile` : ""}`}
      style={{ aspectRatio: ratio }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="edge-photo" />
      ) : null}
      <span className="edge-field__word" style={{ fontSize: `${src ? Math.min(size, 18) : size}cqw` }} aria-hidden="true">
        {word}
      </span>
      <Brackets />
      <span className="edge-regmark" aria-hidden="true" />
      <span className="edge-field__v" aria-hidden="true" />
      <span className="edge-field__h" aria-hidden="true" />
      <span className="edge-field__ring" aria-hidden="true" />
      <div className="edge-field__top" aria-hidden="true">
        <span>{left}</span>
        <span>{right}</span>
      </div>
      <div className="edge-field__bot" aria-hidden="true">
        <span ref={read}>X 0000 · Y 0000</span>
        <span>Mark the centre</span>
      </div>
    </div>
  );
}

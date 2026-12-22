"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { coverTransform, pickAt } from "@/lib/stb/coords";

export type OverlayPoint = { x: number; y: number; label: string };
export type Overlay = { marks?: OverlayPoint[]; judged?: OverlayPoint | null; picks?: (OverlayPoint & { winner?: boolean })[] };

/**
 * The judges' Spot the Ball board. Same geometry as the public play page (components/game/SpotTheBall):
 * coordinates are integer pixels of the original image, origin top-left, clamped 0..width / 0..height,
 * crosshair + zoom + touch loupe. Unlike the play page the frame takes the image's own aspect ratio, so
 * no part of the image is cropped for the judges.
 */
export function JudgeCanvas({ imageSrc, width: IMG_W, height: IMG_H, mark, onMark, overlay, disabled }: {
  imageSrc: string; width: number; height: number;
  mark?: { x: number; y: number } | null;
  onMark?: (p: { x: number; y: number }) => void;
  overlay?: Overlay; disabled?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState(0);
  const [loupe, setLoupe] = useState<{ sx: number; sy: number } | null>(null);
  const drag = useRef(false);
  const interactive = !!onMark && !disabled;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  const toImage = useCallback((sx: number, sy: number) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    // Shared Spot-the-Ball maths: same master-pixel space as player picks.
    const m = { width: IMG_W, height: IMG_H };
    return pickAt({ x: sx - rect.left, y: sy - rect.top }, coverTransform({ width: rect.width, height: rect.height }, m, zoom), m);
  }, [zoom, IMG_W, IMG_H]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => setSize(wrap.clientWidth));
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !wrap || !ctx) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = Math.max(rect.width / IMG_W, rect.height / IMG_H) * zoom;
    const w = IMG_W * base, h = IMG_H * base;
    const dx = rect.width / 2 - w / 2, dy = rect.height / 2 - h / 2;
    const toScreen = (p: { x: number; y: number }) => ({ x: dx + (p.x / IMG_W) * w, y: dy + (p.y / IMG_H) * h });
    const cross = (p: { x: number; y: number }, color: string, r: number, label?: string, lw = 1) => {
      const s = toScreen(p);
      ctx.strokeStyle = color; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(s.x - r, s.y); ctx.lineTo(s.x + r, s.y); ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x, s.y + r); ctx.stroke();
      ctx.fillStyle = color; ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
      if (label) { ctx.font = "11px ui-monospace, monospace"; ctx.fillText(label, s.x + 7, s.y - 7); }
    };
    let stale = false;
    const draw = (img?: HTMLImageElement) => {
      if (stale) return;
      ctx.fillStyle = "#111111"; ctx.fillRect(0, 0, rect.width, rect.height);
      if (img) ctx.drawImage(img, dx, dy, w, h);
      ctx.strokeStyle = "rgba(212,240,76,0.25)"; ctx.lineWidth = 1;
      for (let i = 1; i < 12; i++) { const x = dx + (w / 12) * i; ctx.beginPath(); ctx.moveTo(x, dy); ctx.lineTo(x, dy + h); ctx.stroke(); }
      for (let i = 1; i < 8; i++) { const y = dy + (h / 8) * i; ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx + w, y); ctx.stroke(); }

      overlay?.picks?.forEach((p) => cross(p, p.winner ? "#e8442a" : "#7aa7ff", p.winner ? 12 : 7, p.label, p.winner ? 2 : 1));
      overlay?.marks?.forEach((m) => cross(m, "#d4f04c", 9, m.label));
      if (overlay?.judged) {
        const s = toScreen(overlay.judged);
        ctx.strokeStyle = "#f2f1ed"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(s.x, s.y, 12, 0, Math.PI * 2); ctx.stroke();
        cross(overlay.judged, "#f2f1ed", 18, overlay.judged.label, 2);
      }
      if (mark) {
        cross(mark, "#e8442a", 12, `X ${mark.x} / Y ${mark.y}`, 2);
        const s = toScreen(mark);
        ctx.strokeStyle = "#f2f1ed"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(s.x, s.y, 16, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      const lc = loupeRef.current, lctx = lc?.getContext("2d");
      if (lc && lctx && mark) {
        const S = 132, Z = 3, c = toScreen(mark);
        lc.width = S * dpr; lc.height = S * dpr;
        lctx.fillStyle = "#111111"; lctx.fillRect(0, 0, lc.width, lc.height);
        lctx.drawImage(canvas, (c.x - S / Z / 2) * dpr, (c.y - S / Z / 2) * dpr, (S / Z) * dpr, (S / Z) * dpr, 0, 0, lc.width, lc.height);
        lctx.strokeStyle = "#d4f04c"; lctx.lineWidth = dpr;
        lctx.beginPath(); lctx.moveTo(lc.width / 2, 0); lctx.lineTo(lc.width / 2, lc.height); lctx.moveTo(0, lc.height / 2); lctx.lineTo(lc.width, lc.height / 2); lctx.stroke();
      }
    };
    draw();
    const img = new Image();
    img.onload = () => draw(img);
    img.src = imageSrc;
    return () => { stale = true; };
  }, [imageSrc, IMG_W, IMG_H, zoom, mark, overlay, size, loupe]);

  const local = (e: React.PointerEvent) => { const r = wrapRef.current!.getBoundingClientRect(); return { sx: e.clientX - r.left, sy: e.clientY - r.top }; };
  const nudge = (ddx: number, ddy: number) => { if (interactive && mark) onMark!({ x: clamp(mark.x + ddx, 0, IMG_W), y: clamp(mark.y + ddy, 0, IMG_H) }); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const k: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (k[e.key]) { e.preventDefault(); nudge(...k[e.key]); }
  };
  const zoomBtn = "flex h-10 w-10 items-center justify-center border border-on-frame/30 bg-ink/70 text-on-frame";
  const height = size ? (size * IMG_H) / IMG_W : 0;

  return (
    <div ref={wrapRef} tabIndex={0} onKeyDown={onKeyDown} onPointerMove={(e) => setCursor(toImage(e.clientX, e.clientY))}
      className="relative w-full overflow-hidden bg-frame outline-none ring-signal-ink focus-visible:ring-2"
      style={{ aspectRatio: `${IMG_W} / ${IMG_H}`, touchAction: "none" }}
      aria-label={interactive ? "Judging image. Click to place your mark; arrow keys nudge it by one pixel." : "Judging image"}>
      <canvas ref={canvasRef} className={`h-full w-full ${interactive ? "cursor-crosshair" : "cursor-default"}`}
        onPointerDown={(e) => {
          if (!interactive) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          drag.current = true;
          onMark!(toImage(e.clientX, e.clientY));
          if (e.pointerType !== "mouse") setLoupe(local(e));
        }}
        onPointerMove={(e) => {
          if (!drag.current || !interactive) return;
          onMark!(toImage(e.clientX, e.clientY));
          if (e.pointerType !== "mouse") setLoupe(local(e));
        }}
        onPointerUp={() => { drag.current = false; setLoupe(null); }}
        onPointerCancel={() => { drag.current = false; setLoupe(null); }} />
      {loupe ? (
        <canvas ref={loupeRef} aria-hidden="true" className="edge-loupe"
          style={loupe.sy - 160 >= 4
            ? { left: clamp(loupe.sx - 66, 4, Math.max(4, size - 136)), top: loupe.sy - 160 }
            : { left: loupe.sx > size / 2 ? Math.max(4, loupe.sx - 176) : Math.min(Math.max(4, size - 136), loupe.sx + 44), top: clamp(loupe.sy - 66, 4, Math.max(4, height - 136)) }} />
      ) : null}
      <div className="absolute right-3 top-3 flex gap-1">
        <button type="button" onClick={() => setZoom((z) => clamp(z - 0.25, 1, 4))} className={zoomBtn} aria-label="Zoom out">−</button>
        <button type="button" onClick={() => setZoom((z) => clamp(z + 0.25, 1, 4))} className={zoomBtn} aria-label="Zoom in">+</button>
      </div>
      <div className="absolute left-3 top-3 bg-ink/80 px-2 py-1 font-mono text-[11px] tracking-[0.04em] text-lime">X {cursor?.x ?? "—"} / Y {cursor?.y ?? "—"}</div>
    </div>
  );
}

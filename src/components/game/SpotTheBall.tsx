"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "@/components/raster/Button";
import type { Pick } from "@/lib/basket";

const IMG_W = 3200;
const IMG_H = 2133;

/** The game image. Picks are owned by the caller (the basket), one per ticket, up to `cap`. */
export function SpotTheBall({
  imageSrc,
  picks,
  cap,
  selected,
  onSelect,
  onPicks,
}: {
  imageSrc: string;
  picks: Pick[];
  cap: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onPicks: (picks: Pick[]) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState(1);
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState(0);

  const full = picks.length >= cap;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  const toImage = useCallback(
    (sx: number, sy: number) => {
      const el = wrapRef.current;
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      const cx = (sx - rect.left - rect.width / 2) / zoom;
      const cy = (sy - rect.top - rect.height / 2) / zoom;
      const scale = Math.max(rect.width / IMG_W, rect.height / IMG_H);
      return {
        x: clamp(Math.round(cx / scale + IMG_W / 2), 0, IMG_W),
        y: clamp(Math.round(cy / scale + IMG_H / 2), 0, IMG_H),
      };
    },
    [zoom],
  );

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => setSize(wrap.clientWidth));
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const base = Math.max(rect.width / IMG_W, rect.height / IMG_H) * zoom;
    const w = IMG_W * base;
    const h = IMG_H * base;
    const dx = rect.width / 2 - w / 2;
    const dy = rect.height / 2 - h / 2;

    let stale = false;
    const draw = (img?: HTMLImageElement) => {
      if (stale) return;
      ctx.fillStyle = "#111111";
      ctx.fillRect(0, 0, rect.width, rect.height);
      if (img) ctx.drawImage(img, dx, dy, w, h);

      ctx.strokeStyle = "rgba(212,240,76,0.25)";
      ctx.lineWidth = 1;
      for (let i = 1; i < 12; i++) {
        const x = dx + (w / 12) * i;
        ctx.beginPath();
        ctx.moveTo(x, dy);
        ctx.lineTo(x, dy + h);
        ctx.stroke();
      }
      for (let i = 1; i < 8; i++) {
        const y = dy + (h / 8) * i;
        ctx.beginPath();
        ctx.moveTo(dx, y);
        ctx.lineTo(dx + w, y);
        ctx.stroke();
      }

      const toScreen = (p: { x: number; y: number }) => ({
        x: dx + (p.x / IMG_W) * w,
        y: dy + (p.y / IMG_H) * h,
      });

      picks.forEach((p, i) => {
        const s = toScreen(p);
        const isSel = p.id === selected;
        ctx.strokeStyle = isSel ? "#e8442a" : "#d4f04c";
        ctx.lineWidth = isSel ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(s.x - 10, s.y);
        ctx.lineTo(s.x + 10, s.y);
        ctx.moveTo(s.x, s.y - 10);
        ctx.lineTo(s.x, s.y + 10);
        ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle as string;
        ctx.fillRect(s.x - 2.5, s.y - 2.5, 5, 5);
        ctx.font = "11px ui-monospace, monospace";
        ctx.fillText(`N°${String(i + 1).padStart(3, "0")}`, s.x + 8, s.y - 8);
      });

      if (pending) {
        const s = toScreen(pending);
        ctx.strokeStyle = "#f2f1ed";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    };

    draw();
    const img = new Image();
    img.onload = () => draw(img);
    img.src = imageSrc;
    return () => {
      stale = true;
    };
  }, [picks, selected, zoom, pending, imageSrc, size]);

  const confirmPick = () => {
    if (!pending || full) return;
    const id = `p${Date.now()}`;
    onPicks([...picks, { id, ...pending }]);
    onSelect(id);
    setPending(null);
  };

  const nudge = (dx: number, dy: number) => {
    if (!selected) return;
    onPicks(
      picks.map((p) =>
        p.id === selected ? { ...p, x: clamp(p.x + dx, 0, IMG_W), y: clamp(p.y + dy, 0, IMG_H) } : p,
      ),
    );
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); nudge(-1, 0); }
    if (e.key === "ArrowRight") { e.preventDefault(); nudge(1, 0); }
    if (e.key === "ArrowUp") { e.preventDefault(); nudge(0, -1); }
    if (e.key === "ArrowDown") { e.preventDefault(); nudge(0, 1); }
    if (e.key === "Enter" && pending) confirmPick();
  };

  const zoomBtn = "flex h-10 w-10 items-center justify-center border border-on-frame/30 bg-ink/70 text-on-frame";

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerMove={(e) => setCursor(toImage(e.clientX, e.clientY))}
      className="relative aspect-[3/2] w-full overflow-hidden bg-frame outline-none ring-signal-ink focus-visible:ring-2"
      style={{ touchAction: "none" }}
      aria-label="Spot the Ball image. Click to place a pick."
    >
      <canvas
        ref={canvasRef}
        className={`h-full w-full ${full ? "cursor-default" : "cursor-crosshair"}`}
        onPointerDown={(e) => {
          if (!full) setPending(toImage(e.clientX, e.clientY));
        }}
      />
      <span className="edge-brackets edge-brackets--frame" aria-hidden="true"><i className="tl" /><i className="tr" /><i className="bl" /><i className="br" /><b /></span>

      <div className="absolute right-3 top-3 flex gap-1">
        <button type="button" onClick={() => setZoom((z) => clamp(z - 0.25, 1, 4))} className={zoomBtn} aria-label="Zoom out">−</button>
        <button type="button" onClick={() => setZoom((z) => clamp(z + 0.25, 1, 4))} className={zoomBtn} aria-label="Zoom in">+</button>
      </div>

      <div className="absolute left-3 top-3 bg-ink/80 px-2 py-1 font-mono text-[11px] tracking-[0.04em] text-lime">
        X {cursor?.x ?? "—"} / Y {cursor?.y ?? "—"}
      </div>

      {pending && !full ? (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
          <Button size="sm" variant="signal" onClick={confirmPick}>
            <span className="whitespace-nowrap">Confirm pick · X {pending.x} / Y {pending.y}</span>
          </Button>
        </div>
      ) : null}
      {full ? (
        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-ink/80 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.04em] text-lime">
          All {cap} {cap === 1 ? "pick" : "picks"} placed for this prize
        </p>
      ) : null}
    </div>
  );
}

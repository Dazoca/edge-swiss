"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "@/components/raster/Button";
import { rand } from "@/lib/utils";

type Pick = { id: string; x: number; y: number };

const IMG_W = 3200;
const IMG_H = 2133;

export function SpotTheBall({
  competitionSlug,
  prizeName,
  ticketPriceCents,
  cap,
  imageSrc,
}: {
  competitionSlug: string;
  prizeName: string;
  ticketPriceCents: number;
  cap: number;
  imageSrc: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [picks, setPicks] = useState<Pick[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  const toImage = useCallback(
    (sx: number, sy: number) => {
      const el = wrapRef.current;
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      const cx = (sx - rect.left - rect.width / 2 - pan.x) / zoom;
      const cy = (sy - rect.top - rect.height / 2 - pan.y) / zoom;
      const scale = Math.max(rect.width / IMG_W, rect.height / IMG_H);
      return {
        x: clamp(Math.round(cx / scale + IMG_W / 2), 0, IMG_W),
        y: clamp(Math.round(cy / scale + IMG_H / 2), 0, IMG_H),
      };
    },
    [pan.x, pan.y, zoom],
  );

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

    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, rect.width, rect.height);

    const base = Math.max(rect.width / IMG_W, rect.height / IMG_H) * zoom;
    const w = IMG_W * base;
    const h = IMG_H * base;
    const dx = rect.width / 2 + pan.x - w / 2;
    const dy = rect.height / 2 + pan.y - h / 2;

    const draw = (img?: HTMLImageElement) => {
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
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    };

    const img = new Image();
    img.onload = () => draw(img);
    img.onerror = () => draw();
    img.src = imageSrc;
  }, [picks, selected, zoom, pan, pending, imageSrc]);

  const onPointerDown = (e: React.PointerEvent) => {
    const pt = toImage(e.clientX, e.clientY);
    setPending(pt);
  };

  const confirmPick = () => {
    if (!pending || picks.length >= cap) return;
    const id = `p${Date.now()}`;
    setPicks((prev) => [...prev, { id, ...pending }]);
    setSelected(id);
    setPending(null);
  };

  const removePick = (id: string) => {
    setPicks((prev) => prev.filter((p) => p.id !== id));
    if (selected === id) setSelected(null);
  };

  const nudge = (dx: number, dy: number) => {
    if (!selected) return;
    setPicks((prev) =>
      prev.map((p) =>
        p.id === selected
          ? { ...p, x: clamp(p.x + dx, 0, IMG_W), y: clamp(p.y + dy, 0, IMG_H) }
          : p,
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

  const total = picks.length * ticketPriceCents;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div
        ref={wrapRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => setCursor(toImage(e.clientX, e.clientY))}
        onPointerDown={onPointerDown}
        className="relative aspect-[3/2] w-full overflow-hidden bg-frame outline-none ring-signal-ink focus-visible:ring-2"
        style={{ touchAction: "none" }}
        aria-label="Spot the Ball image. Click to place a pick."
      >
        <canvas ref={canvasRef} className="h-full w-full cursor-crosshair" />
        <span className="edge-brackets edge-brackets--frame" aria-hidden="true"><i className="tl" /><i className="tr" /><i className="bl" /><i className="br" /><b /></span>

        <div className="absolute right-3 top-3 flex gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => clamp(z - 0.25, 1, 4))}
            className="flex h-10 w-10 items-center justify-center border border-on-frame/30 bg-ink/70 text-on-frame"
            aria-label="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => clamp(z + 0.25, 1, 4))}
            className="flex h-10 w-10 items-center justify-center border border-on-frame/30 bg-ink/70 text-on-frame"
            aria-label="Zoom in"
          >
            +
          </button>
        </div>

        <div className="absolute left-3 top-3 bg-ink/80 px-2 py-1 font-mono text-[11px] tracking-[0.04em] text-lime">
          X {cursor?.x ?? "—"} / Y {cursor?.y ?? "—"}
        </div>

        {pending ? (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
            <Button size="sm" variant="signal" onClick={confirmPick}>
              Confirm pick · X {pending.x} / Y {pending.y}
            </Button>
          </div>
        ) : null}
      </div>

      <aside className="bg-frame p-6 text-on-frame">
        <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-on-frame/60">
          Current prize
        </p>
        <p className="mt-2 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em]">
          {prizeName}
        </p>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.04em] text-on-frame/60">
          {rand(ticketPriceCents)} per ticket
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-on-frame/20 pt-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-on-frame/60">Tickets</p>
            <p className="mt-1 font-display text-[32px] font-semibold leading-none tabular-nums text-lime">
              {picks.length}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-on-frame/60">Left</p>
            <p className="mt-1 font-display text-[32px] font-semibold leading-none tabular-nums">
              {cap - picks.length}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-on-frame/60">Limit</p>
            <p className="mt-1 font-display text-[32px] font-semibold leading-none tabular-nums">
              {cap}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-on-frame/20 pt-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-on-frame/60">Picks</p>
          {picks.length === 0 ? (
            <p className="mt-2 text-[13px] text-on-frame/60">
              Tap the image to place a pick. Zoom in for precision.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {picks.map((p, i) => (
                <li
                  key={p.id}
                  className={`flex items-center justify-between gap-2 text-[13px] ${
                    selected === p.id ? "text-lime" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(p.id)}
                    className="text-left tabular-nums"
                  >
                    N°{String(i + 1).padStart(3, "0")} · X {p.x} / Y {p.y}
                  </button>
                  <button
                    type="button"
                    onClick={() => removePick(p.id)}
                    aria-label={`Remove pick ${i + 1}`}
                    className="px-2 text-on-frame/70 hover:text-signal"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6">
          <Button variant="signal" block disabled={picks.length === 0} href="/checkout">
            {picks.length === 0 ? "Place a pick to continue" : `Checkout · ${rand(total)} →`}
          </Button>
        </div>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.04em] text-on-frame/50">
          {competitionSlug} · picks lock on payment
        </p>
      </aside>
    </div>
  );
}

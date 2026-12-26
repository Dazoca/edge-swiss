"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "@/components/raster/Button";
import type { Pick } from "@/lib/basket";
import { tick } from "@/lib/sound";
import { coverTransform, pickAt } from "@/lib/stb/coords";
import { engaged } from "@/lib/push/client";

/** Legacy fixture size, used when a competition has no game_images row yet. */
const FALLBACK_W = 3200;
const FALLBACK_H = 2133;

/** The game image. Picks are owned by the caller (the basket), one per ticket, up to `cap`. */
export function SpotTheBall({
  imageSrc,
  imageWidth = FALLBACK_W,
  imageHeight = FALLBACK_H,
  picks,
  cap,
  selected,
  onSelect,
  onPicks,
}: {
  imageSrc: string;
  /** Pixel size of the image. Picks are in this pixel space, origin top-left (same as judge marks). */
  imageWidth?: number;
  imageHeight?: number;
  picks: Pick[];
  cap: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onPicks: (picks: Pick[]) => void;
}) {
  const IMG_W = imageWidth;
  const IMG_H = imageHeight;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState(1);
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState(0);
  const [pulse, setPulse] = useState<{ sx: number; sy: number; text: string; k: number } | null>(null);
  const [loupe, setLoupe] = useState<{ sx: number; sy: number } | null>(null);
  const [tool, setTool] = useState<"pick" | "line">("pick");
  const [lineTo, setLineTo] = useState<{ x: number; y: number } | null>(null);
  const lineStart = useRef<{ x: number; y: number } | null>(null);
  const downAt = useRef<{ x: number; y: number } | null>(null);
  const [lines, setLines] = useState<{ id: string; a: { x: number; y: number }; b: { x: number; y: number } }[]>([]);
  const loupeRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef(false);

  const full = picks.length >= cap;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  const toImage = useCallback(
    (sx: number, sy: number) => {
      const el = wrapRef.current;
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      // Shared maths (src/lib/stb/coords): master px from the stored master size, never the loaded variant.
      const t = coverTransform({ width: rect.width, height: rect.height }, { width: IMG_W, height: IMG_H }, zoom);
      return {
        ...pickAt({ x: sx - rect.left, y: sy - rect.top }, t, { width: IMG_W, height: IMG_H }),
      };
    },
    [zoom, IMG_W, IMG_H],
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
      ctx.fillStyle = "#141414";
      ctx.fillRect(0, 0, rect.width, rect.height);
      if (img) ctx.drawImage(img, dx, dy, w, h);

      ctx.strokeStyle = "rgba(243,240,232,0.16)";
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
        ctx.strokeStyle = isSel ? "#1f3d2b" : "#f3f0e8";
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
        ctx.fillText(String(i + 1), s.x + 10, s.y - 8);
      });

      // straight-line tools
      ctx.setLineDash([]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#7fa98c";
      lines.forEach((ln) => {
        const A = toScreen(ln.a), B2 = toScreen(ln.b);
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B2.x, B2.y); ctx.stroke();
        ctx.beginPath(); ctx.arc(A.x, A.y, 3, 0, Math.PI * 2); ctx.fillStyle = "#7fa98c"; ctx.fill();
        ctx.beginPath(); ctx.arc(B2.x, B2.y, 3, 0, Math.PI * 2); ctx.fill();
      });
      if (lineStart.current && lineTo) {
        const A = toScreen(lineStart.current), B2 = toScreen(lineTo);
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B2.x, B2.y); ctx.stroke();
        ctx.setLineDash([]);
      }

      if (pending) {
        const s = toScreen(pending);
        ctx.strokeStyle = "#f3f0e8";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const lc = loupeRef.current;
      const lctx = lc?.getContext("2d");
      if (lc && lctx && pending) {
        const S = 132;
        const Z = 3;
        const c = toScreen(pending);
        lc.width = S * dpr;
        lc.height = S * dpr;
        lctx.fillStyle = "#141414";
        lctx.fillRect(0, 0, lc.width, lc.height);
        lctx.drawImage(canvas, (c.x - S / Z / 2) * dpr, (c.y - S / Z / 2) * dpr, (S / Z) * dpr, (S / Z) * dpr, 0, 0, lc.width, lc.height);
        lctx.strokeStyle = "#1f3d2b";
        lctx.lineWidth = dpr;
        lctx.beginPath();
        lctx.moveTo(lc.width / 2, 0);
        lctx.lineTo(lc.width / 2, lc.height);
        lctx.moveTo(0, lc.height / 2);
        lctx.lineTo(lc.width, lc.height / 2);
        lctx.stroke();
      }
    };

    draw();
    const img = new Image();
    img.onload = () => draw(img);
    img.src = imageSrc;
    return () => {
      stale = true;
    };
  }, [picks, selected, zoom, pending, imageSrc, size, loupe, IMG_W, IMG_H, lines, lineTo, tool]);

  useEffect(() => {
    if (!pulse) return;
    const t = window.setTimeout(() => setPulse(null), 2200);
    return () => window.clearTimeout(t);
  }, [pulse]);

  const local = (e: React.PointerEvent) => {
    const r = wrapRef.current!.getBoundingClientRect();
    return { sx: e.clientX - r.left, sy: e.clientY - r.top };
  };

  /** Drop a pin where the pointer is. No confirm step. */
  const dropPick = (p: { x: number; y: number }) => {
    if (full) return;
    const r = wrapRef.current?.getBoundingClientRect();
    if (r) {
      const k = Math.max(r.width / IMG_W, r.height / IMG_H) * zoom;
      setPulse({ sx: r.width / 2 + (p.x - IMG_W / 2) * k, sy: r.height / 2 + (p.y - IMG_H / 2) * k, text: `X ${p.x} / Y ${p.y}`, k: Date.now() });
    }
    tick("lock");
    if (typeof navigator !== "undefined") navigator.vibrate?.(10);
    const id = `p${Date.now()}`;
    onPicks([...picks, { id, ...p }]);
    engaged("pick");
    onSelect(id);
    setPending(null);
  };

  /** Remove the selected (or newest) pin. */
  const undoPick = () => {
    if (!picks.length) return;
    const id = selected ?? picks[picks.length - 1].id;
    onPicks(picks.filter((q) => q.id !== id));
    onSelect(null);
    setPending(null);
  };

  const finishLine = () => {
    const a = lineStart.current;
    if (!a || !lineTo) { lineStart.current = null; setLineTo(null); return; }
    setLines((l) => [...l.slice(-3), { id: `l${Date.now()}`, a, b: lineTo }]);
    lineStart.current = null;
    setLineTo(null);
  };

  const confirmPick = () => {
    if (!pending || full) return;
    const r = wrapRef.current?.getBoundingClientRect();
    if (r) {
      const k = Math.max(r.width / IMG_W, r.height / IMG_H) * zoom;
      const p4 = (n: number) => String(n).padStart(4, "0");
      setPulse({
        sx: r.width / 2 + (pending.x - IMG_W / 2) * k,
        sy: r.height / 2 + (pending.y - IMG_H / 2) * k,
        text: `X ${p4(pending.x)} / Y ${p4(pending.y)}`,
        k: Date.now(),
      });
    }
    tick("lock");
    if (typeof navigator !== "undefined") navigator.vibrate?.(10);
    const id = `p${Date.now()}`;
    onPicks([...picks, { id, ...pending }]);
    engaged("pick");
    onSelect(id);
    setPending(null);
  };

  const nudge = (dx: number, dy: number) => {
    if (!selected) return;
    onPicks(
      picks.map((p) =>
        p.id === selected ? { ...p, x: clamp(p.x + dx, 0, IMG_W - 1), y: clamp(p.y + dy, 0, IMG_H - 1) } : p,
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

  const zoomBtn = "flex h-10 w-10 items-center justify-center border border-on-frame/30 bg-ink/70 text-bone";

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerMove={(e) => setCursor(toImage(e.clientX, e.clientY))}
      className="edge-stage relative w-full overflow-hidden bg-frame outline-none ring-signal-ink focus-visible:ring-2"
      style={{ touchAction: "none" }}
      aria-label="Spot the Ball image. Click to place a pick."
    >
      <canvas
        ref={canvasRef}
        className={`h-full w-full ${full ? "cursor-default" : "cursor-crosshair"}`}
        onPointerDown={(e) => {
          if (tool === "line") {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            drag.current = true;
            lineStart.current = toImage(e.clientX, e.clientY);
            setLineTo(lineStart.current);
            return;
          }
          if (full) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          drag.current = true;
          downAt.current = { x: e.clientX, y: e.clientY };
          setPending(toImage(e.clientX, e.clientY));
          if (e.pointerType !== "mouse") setLoupe(local(e));
        }}
        onPointerMove={(e) => {
          if (tool === "line" && drag.current) {
            const p = toImage(e.clientX, e.clientY);
            if (lineStart.current) setLineTo(p);
            return;
          }
          if (!drag.current) return;
          setPending(toImage(e.clientX, e.clientY));
          if (e.pointerType !== "mouse") setLoupe(local(e));
        }}
        onPointerUp={(e) => {
          drag.current = false; setLoupe(null);
          if (tool === "line") { finishLine(); return; }
          if (full) return;
          // a tap (little movement) drops the pick immediately; a drag also drops it where you let go
          const p = toImage(e.clientX, e.clientY);
          const start = downAt.current;
          const moved = start ? Math.hypot(e.clientX - start.x, e.clientY - start.y) : 0;
          if (moved < 40) dropPick(p);
          else dropPick(p);
        }}
        onPointerCancel={() => { drag.current = false; setLoupe(null); setLineTo(null); lineStart.current = null; }}
      />
      {loupe ? (
        <canvas
          ref={loupeRef}
          aria-hidden="true"
          className="edge-loupe"
          style={
            loupe.sy - 160 >= 4
              ? { left: clamp(loupe.sx - 66, 4, Math.max(4, size - 136)), top: loupe.sy - 160 }
              : {
                  left: loupe.sx > size / 2 ? Math.max(4, loupe.sx - 176) : Math.min(Math.max(4, size - 136), loupe.sx + 44),
                  top: clamp(loupe.sy - 66, 4, Math.max(4, (size * IMG_H) / IMG_W - 136)),
                }
          }
        />
      ) : null}
      {pulse ? (
        <span key={pulse.k} className="edge-pulse" aria-hidden="true" style={{ left: pulse.sx, top: pulse.sy }}>
          <span className="eg-pinring eg-pinring--abs" />
          <i />
          <i />
          <b style={pulse.sx > size - 150 ? { left: "auto", right: 12 } : undefined}>{pulse.text}</b>
        </span>
      ) : null}
      <span className="edge-brackets edge-brackets--frame" aria-hidden="true"><i className="tl" /><i className="tr" /><i className="bl" /><i className="br" /><b /></span>

      <div className="absolute right-3 top-3 flex gap-1">
        <button type="button" onClick={() => setZoom((z) => clamp(z - 0.25, 1, 4))} className={zoomBtn} aria-label="Zoom out">−</button>
        <button type="button" onClick={() => setZoom((z) => clamp(z + 0.25, 1, 4))} className={zoomBtn} aria-label="Zoom in">+</button>
      </div>

      <div className="absolute left-3 bottom-3 flex gap-1">
        <button type="button" onClick={() => setTool("pick")} aria-pressed={tool === "pick"} className={zoomBtn + " w-auto px-3 gap-1.5 text-[12px] " + (tool === "pick" ? "bg-bone text-ink" : "")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 2v20M2 12h20" /></svg>
          Pin
        </button>
        <button type="button" onClick={() => setTool("line")} aria-pressed={tool === "line"} className={zoomBtn + " w-auto px-3 gap-1.5 text-[12px] " + (tool === "line" ? "bg-bone text-ink" : "")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 20L20 4" /></svg>
          Line
        </button>
        <button type="button" onClick={undoPick} disabled={!picks.length} className={zoomBtn + " w-auto px-3 gap-1.5 text-[12px] disabled:opacity-40"}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 14L4 9l5-5" /><path d="M4 9h11a5 5 0 010 10h-3" /></svg>
          Undo
        </button>
      </div>

      <div className="edge-hud-readout absolute left-3 top-3 px-2 py-1 font-mono text-[11px] tracking-[0.04em] text-[#7fa98c]" style={{ background: "rgba(20,20,20,.62)", borderRadius: 999 }}>
        X {cursor?.x ?? "—"} / Y {cursor?.y ?? "—"}
      </div>

      {full ? (
        <p className="edge-hud-full absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-2 font-mono text-[11px] uppercase tracking-[0.04em] text-[#7fa98c]" style={{ background: "rgba(20,20,20,.62)", borderRadius: 999 }}>
          All {cap} {cap === 1 ? "pick" : "picks"} placed for this prize
        </p>
      ) : null}
    </div>
  );
}

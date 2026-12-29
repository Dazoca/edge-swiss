"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Pick } from "@/lib/basket";
import type { Priced } from "@/lib/discount";
import { pct } from "@/lib/discount";
import { PLAY } from "@/lib/copy";
import { rand } from "@/lib/utils";
import { fitScale, initialMobileTransform, toScreen, variantWidth, type Pt, type Size } from "@/lib/stb/coords";
import { PanZoom } from "@/lib/stb/panzoom";
import { engaged } from "@/lib/push/client";
import { tick } from "@/lib/sound";

/** Next image optimiser URL for a width variant; the full master is the original file. */
export function variantSrc(src: string, w: 1280 | 2560 | "full"): string {
  if (w === "full") return src;
  return "/_next/image?url=" + encodeURIComponent(src) + "&w=" + w + "&q=80";
}

export function compactCountdown(to: string, now = Date.now()): string {
  const ms = Math.max(0, new Date(to).getTime() - now);
  const d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, m = Math.floor(ms / 60000) % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return d + "D " + p(h) + "H " + p(m) + "M";
}

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2));
const MAG = 120;
const MAG_ZOOM = 2;

type Props = {
  prizeName: string;
  number: string;
  closesAt: string;
  image: string;
  master: Size;
  focus: Pt | null;
  picks: Pick[];
  cap: number;
  onPicks: (p: Pick[]) => void;
  onClose: () => void;
  priced: Priced;
  /** Picks still to place across the whole basket (all prizes). */
  leftOverall: number;
  next?: { label: string; go: () => void } | null;
  onPay: () => void;
  editHref?: string;
};

export function MobileGame(p: Props) {
  const { master, picks, cap } = p;
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const magImgRef = useRef<HTMLImageElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const pinRefs = useRef(new Map<string, HTMLDivElement>());
  const pz = useRef<PanZoom | null>(null);
  const raf = useRef(0);
  const [imgReady, setImgReady] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [src, setSrc] = useState(() => variantSrc(p.image, 1280));
  const srcLevel = useRef<1280 | 2560 | "full">(1280);
  const [grid, setGrid] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [tools, setTools] = useState(false);
  const [tool, setTool] = useState<"pick" | "line">("pick");
  const [lines, setLines] = useState<{ id: string; a: Pt; b: Pt }[]>([]);
  const lineStart = useRef<Pt | null>(null);
  const [lineTo, setLineTo] = useState<Pt | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [justLocked, setJustLocked] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const sizeOk = master.width > 0 && master.height > 0;
  const closeRef = useRef(p.onClose);
  closeRef.current = p.onClose;

  // Apply the transform straight to the DOM — no React render per pointer move.
  const apply = useCallback(() => {
    raf.current = 0;
    const z = pz.current;
    const layer = layerRef.current;
    if (!z || !layer) return;
    const { scale, tx, ty } = z.t;
    layer.style.transform = "translate3d(" + tx + "px," + ty + "px,0) scale(" + scale + ")";
    pinRefs.current.forEach((el, id) => {
      const pk = picks.find((q) => q.id === id);
      if (!pk) return;
      const s = toScreen(pk, z.t);
      el.style.transform = "translate3d(" + s.x + "px," + s.y + "px,0)";
    });
    const c = z.crosshair();
    if (coordsRef.current) coordsRef.current.textContent = "X " + c.x + " / Y " + c.y;
    const mi = magImgRef.current;
    if (mi) {
      const ms = scale * MAG_ZOOM;
      mi.style.transform = "translate3d(" + (MAG / 2 - (c.x + 0.5) * ms) + "px," + (MAG / 2 - (c.y + 0.5) * ms) + "px,0) scale(" + ms + ")";
    }
    // upgrade the image once the zoom needs it (1280 → 2560 → full master past 2×)
    const want = variantWidth(scale, z.minScale, master, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
    const rank = { 1280: 0, 2560: 1, full: 2 } as const;
    if (rank[want] > rank[srcLevel.current]) {
      srcLevel.current = want;
      const next = variantSrc(p.image, want);
      const im = new Image();
      im.onload = () => setSrc(next);
      im.src = next;
    }
  }, [picks, master, p.image]);

  const schedule = useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(apply);
  }, [apply]);

  // init + resize / orientation change
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const view = { width: r.width, height: r.height };
      if (!view.width || !view.height) return;
      if (!pz.current) pz.current = new PanZoom(master, view, initialMobileTransform(view, master, p.focus));
      else pz.current.setView(view);
      apply();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("orientationchange", measure);
    return () => { ro.disconnect(); window.removeEventListener("orientationchange", measure); };
  }, [master, p.focus, apply]);

  useEffect(() => { apply(); }, [apply, picks]);

  // lock page scroll + Escape
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    window.addEventListener("keydown", onKey);
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => { document.documentElement.style.overflow = prev; window.removeEventListener("keydown", onKey); clearInterval(t); };
  }, []);

  const local = (e: { clientX: number; clientY: number }) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onDown = (e: React.PointerEvent) => {
    try { (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); } catch { /* not an active pointer */ }
    // Line tool: the first tap plants the anchor, the second finishes the line.
    if (tool === "line") {
      const z = pz.current; if (!z) return;
      const c = z.crosshair();
      if (!lineStart.current) { lineStart.current = c; setLineTo(c); }
      else { setLines((l) => [...l.slice(-3), { id: "l" + Date.now(), a: lineStart.current as Pt, b: c }]); lineStart.current = null; setLineTo(null); }
      return;
    }
    pz.current?.down(e.pointerId, local(e));
  };
  const onMove = (e: React.PointerEvent) => {
    if (tool === "line") { const z = pz.current; if (z && lineStart.current) { setLineTo(z.crosshair()); schedule(); } return; }
    if (pz.current) { pz.current.move(e.pointerId, local(e)); schedule(); }
  };
  const onUp = (e: React.PointerEvent) => {
    // A tap never places a pick; a double-tap zooms around the crosshair.
    pz.current?.up(e.pointerId, e.timeStamp);
    schedule();
  };
  const onWheel = (e: React.WheelEvent) => {
    const z = pz.current; if (!z) return;
    z.zoomTo(z.t.scale * Math.exp(-e.deltaY * 0.0015));
    schedule();
  };

  // nudge pad: 1 master px per tap, hold to repeat
  const hold = useRef<{ t?: ReturnType<typeof setTimeout>; i?: ReturnType<typeof setInterval> }>({});
  const stopHold = () => { clearTimeout(hold.current.t); clearInterval(hold.current.i); hold.current = {}; };
  const nudge = (dx: number, dy: number) => { pz.current?.nudge(dx, dy); apply(); };
  const startHold = (dx: number, dy: number) => {
    stopHold();
    nudge(dx, dy);
    hold.current.t = setTimeout(() => { hold.current.i = setInterval(() => nudge(dx, dy), 50); }, 350);
  };
  useEffect(() => stopHold, []);

  const full = picks.length >= cap;
  const canLock = imgReady && sizeOk && !!pz.current;

  const lock = () => {
    const z = pz.current; if (!z || !canLock) return;
    const c = z.crosshair();
    if (editing) {
      const n = picks.findIndex((q) => q.id === editing) + 1;
      p.onPicks(picks.map((q) => (q.id === editing ? { ...q, x: c.x, y: c.y } : q)));
      setLive("Pick " + n + " moved to X " + c.x + ", Y " + c.y);
      setEditing(null);
      return;
    }
    if (full) return;
    const pick: Pick = { id: newId(), x: c.x, y: c.y };
    const n = picks.length + 1;
    p.onPicks([...picks, pick]);
    navigator.vibrate?.(10);
    tick("lock");
    setJustLocked(pick.id);
    engaged("pick");
    setLive("Pick " + n + " locked at X " + c.x + ", Y " + c.y);
    setToast(PLAY.mobileLocked(n));
    setTimeout(() => setToast(null), 2600);
    setTimeout(() => setJustLocked(null), 500);
  };

  const focusPick = (id: string) => {
    const pk = picks.find((q) => q.id === id); if (!pk || !pz.current) return;
    pz.current.centreOn(pk, Math.max(pz.current.t.scale, pz.current.minScale * 2));
    setEditing(id);
    setSheet(false);
    schedule();
  };
  const removePick = (id: string) => {
    const n = picks.findIndex((q) => q.id === id) + 1;
    p.onPicks(picks.filter((q) => q.id !== id));
    setEditing(null);
    setLive("Pick " + n + " deleted");
  };

  const editingN = editing ? picks.findIndex((q) => q.id === editing) + 1 : 0;
  const allPlaced = p.leftOverall === 0;
  let mainLabel: string;
  let mainAction: () => void;
  if (editing) { mainLabel = "Move pick " + editingN + " here"; mainAction = lock; }
  else if (!full) { mainLabel = "Lock pick " + (picks.length + 1) + " of " + cap; mainAction = lock; }
  else if (!allPlaced && p.next) { mainLabel = p.next.label; mainAction = p.next.go; }
  else { mainLabel = "Pay " + rand(p.priced.totalCents) + " and lock picks"; mainAction = p.onPay; }
  const mainDisabled = (editing || !full) ? !canLock : false;

  // swipe the sheet handle up/down
  const swipe = useRef<number | null>(null);

  const btn = "flex min-h-[44px] min-w-[44px] items-center justify-center";
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={"Spot the Ball · " + p.prizeName}
      data-stb-mobile
      className="edge-game fixed inset-0 z-[100] flex flex-col bg-bone text-ink"
      style={{ height: "100dvh", paddingTop: "env(safe-area-inset-top)", paddingLeft: "env(safe-area-inset-left)", paddingRight: "env(safe-area-inset-right)" }}
    >
      {/* top bar — minimal: close, prize, picks count. Everything else lives in Tools. */}
      <div className="edge-hud__top">
        <button type="button" onClick={p.onClose} className={btn + " rounded-full text-ink"} aria-label="Close game"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[17px] font-medium leading-tight tracking-[-0.02em]">{p.prizeName}</p>
          <p className="mt-0.5 text-[12px] leading-tight text-taupe tabular" aria-label={"Closes in " + compactCountdown(p.closesAt, now)}>Closes in {compactCountdown(p.closesAt, now)}</p>
        </div>
        <span className="edge-hud__count tabular" aria-label={picks.length + " of " + cap + " picks placed"} data-progress>
          <b>{picks.length}</b> / {cap}
        </span>
        <button type="button" onClick={() => setTools((t) => !t)} aria-expanded={tools} aria-controls="stb-tools" className={btn + " edge-hud__toolsbtn"} data-on={tools ? "" : undefined}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          <span className="sr-only">Tools</span>
        </button>
      </div>

      {/* photo stage */}
      <div
        ref={stageRef}
        className="relative min-h-0 flex-1 touch-none select-none overflow-hidden bg-[#1c1c1c]"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={(e) => { pz.current?.up(e.pointerId); }}
        onWheel={onWheel}
        data-stage
      >
        <div ref={layerRef} className="absolute left-0 top-0 origin-top-left will-change-transform" style={{ width: master.width, height: master.height }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={"Match photograph for " + p.prizeName + ", ball removed"}
            draggable={false}
            width={master.width}
            height={master.height}
            onLoad={() => { setImgReady(true); setImgError(false); }}
            onError={() => { if (srcLevel.current !== "full") { srcLevel.current = "full"; setSrc(p.image); } else setImgError(true); }}
            className="pointer-events-none block h-full w-full max-w-none"
            style={{ width: master.width, height: master.height }}
          />
          {grid ? (
            <svg className="pointer-events-none absolute inset-0" width={master.width} height={master.height} aria-hidden="true">
              <defs><pattern id="stbgrid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1" vectorEffect="non-scaling-stroke" /></pattern></defs>
              <rect width="100%" height="100%" fill="url(#stbgrid)" />
            </svg>
          ) : null}
        </div>

        {!imgReady ? (
          <div className="absolute inset-0 animate-pulse bg-gradient-to-b from-white/10 to-white/5 motion-reduce:animate-none" role="status" aria-label="Loading photo">
            {imgError ? <p className="absolute inset-x-0 top-1/3 text-center text-[15px]">The photo could not load. Check your connection.</p> : null}
          </div>
        ) : null}

        {/* pins */}
        {picks.map((pk, i) => (
          <div
            key={pk.id}
            ref={(el) => { if (el) pinRefs.current.set(pk.id, el); else pinRefs.current.delete(pk.id); }}
            className="pointer-events-none absolute left-0 top-0"
            aria-hidden="true"
          >
            <span className={"absolute -left-[13px] -top-[13px] flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 font-mono text-[12px] font-bold " + (pk.id === editing ? "border-[#b44dff] bg-[#b44dff] text-white" : "border-bone bg-ink text-bone") + (pk.id === justLocked ? " eg-pindrop" : "")}>{i + 1}</span>
            {pk.id === justLocked ? <span className="eg-pinring" aria-hidden="true" /> : null}
          </div>
        ))}

        {/* fixed crosshair */}
        <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
          <svg width="44" height="44" viewBox="-22 -22 44 44" className="absolute -left-[22px] -top-[22px] overflow-visible">
            <circle r="12" fill="none" stroke="black" strokeWidth="3" /><circle r="12" fill="none" stroke="white" strokeWidth="1.5" />
            <path d="M-22 0H-5M5 0H22M0 -22V-5M0 5V22" stroke="black" strokeWidth="3" /><path d="M-22 0H-5M5 0H22M0 -22V-5M0 5V22" stroke="#7fa98c" strokeWidth="1.5" />
            <circle r="1.2" fill="#7fa98c" />
          </svg>
          {/* magnifier, 3× current zoom, above the crosshair */}
          <div className="absolute overflow-hidden rounded-full border border-[#f2eee4] bg-black shadow-[0_8px_24px_rgba(0,0,0,.45)]" style={{ width: MAG, height: MAG, left: -MAG / 2, top: -MAG - 40 }} data-magnifier>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={magImgRef} src={src} alt="" draggable={false} className="absolute left-0 top-0 block max-w-none origin-top-left" style={{ width: master.width, height: master.height }} />
            <span className="absolute left-1/2 top-0 h-full w-px bg-[#7fa98c]" /><span className="absolute left-0 top-1/2 h-px w-full bg-[#7fa98c]" />
          </div>
        </div>

        {/* ── HUD: hint pill at the top, coords + grid in a bottom chip row ── */}
        <p className="edge-hud__hint">{tool === "line" ? (lineStart.current ? "Tap to finish the line" : "Tap to start a line") : editing ? "Line up pick " + editingN + ", then move it here." : PLAY.mobileHint}</p>
        {/* drawn measuring lines (line tool) */}
        {(lines.length > 0 || (lineStart.current && lineTo)) ? (
          <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            {[...lines, ...(lineStart.current && lineTo ? [{ id: "live", a: lineStart.current, b: lineTo }] : [])].map((ln) => {
              const z = pz.current; if (!z) return null;
              const a = toScreen(ln.a, z.t), b2 = toScreen(ln.b, z.t);
              return <line key={ln.id} x1={a.x} y1={a.y} x2={b2.x} y2={b2.y} stroke="#b44dff" strokeWidth="2" strokeDasharray={ln.id === "live" ? "6 4" : undefined} vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
        ) : null}
        <div className="edge-hud__chips">
          <span ref={coordsRef} className="edge-hud__chip edge-hud__chip--coords" data-coords>X – / Y –</span>
        </div>
        {toast ? <p className="edge-hud__toast">{toast}</p> : null}
      </div>

      {/* ── tools sheet: grid, nudge pad, line tool — tucked away so the photo is the game ── */}
      {tools ? (
        <div id="stb-tools" className="edge-hud__tools">
          <div className="edge-hud__toolsrow">
            <button type="button" onClick={() => setTool("pick")} aria-pressed={tool === "pick"} className="edge-hud__tool" data-on={tool === "pick" ? "" : undefined}>Pick</button>
            <button type="button" onClick={() => setTool("line")} aria-pressed={tool === "line"} className="edge-hud__tool" data-on={tool === "line" ? "" : undefined}>Line</button>
            <button type="button" onClick={() => setGrid((g) => !g)} aria-pressed={grid} className="edge-hud__tool" data-on={grid ? "" : undefined}>Grid {grid ? "on" : "off"}</button>
            {lines.length ? <button type="button" onClick={() => { setLines([]); lineStart.current = null; setLineTo(null); }} className="edge-hud__tool">Clear lines</button> : null}
          </div>
          <div className="edge-hud__toolsrow edge-hud__toolsrow--pad">
            <span className="edge-hud__toolsk">Nudge 1 px</span>
            <div className="edge-hud__pad" aria-label="Nudge the crosshair one pixel" role="group">
              {([["↑", 0, -1, "Nudge up", "col-start-2"], ["←", -1, 0, "Nudge left", "col-start-1 row-start-2"], ["↓", 0, 1, "Nudge down", "col-start-2 row-start-2"], ["→", 1, 0, "Nudge right", "col-start-3 row-start-2"]] as const).map(([g, dx, dy, label, pos]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className={"edge-hud__padbtn " + pos}
                  onPointerDown={(e) => { e.preventDefault(); startHold(dx, dy); }}
                  onPointerUp={stopHold}
                  onPointerLeave={stopHold}
                  onPointerCancel={stopHold}
                  onClick={(e) => { if (e.detail === 0) nudge(dx, dy); }}
                  onContextMenu={(e) => e.preventDefault()}
                >{g}</button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* ── slim action bar: just the one button ── */}
      <div className="edge-hud__action edge-hud__action--slim">
        <div className="edge-hud__cta">
          {editing ? (
            <div className="edge-hud__editrow">
              <button type="button" onClick={() => removePick(editing)} className={btn + " edge-hud__edit"}>Delete pick {editingN}</button>
              <button type="button" onClick={() => setEditing(null)} className={btn + " edge-hud__edit"}>Cancel</button>
            </div>
          ) : null}
          <button type="button" onClick={mainAction} disabled={mainDisabled} data-main className="edge-hud__main">
            {mainLabel}
          </button>
        </div>
      </div>

      {/* bottom sheet */}
      <div className="border-t border-rule bg-paper" style={{ paddingBottom: "env(safe-area-inset-bottom)" }} data-sheet={sheet ? "open" : "closed"}>
        <button
          type="button"
          aria-expanded={sheet}
          aria-controls="stb-sheet"
          onClick={() => setSheet((s) => !s)}
          onPointerDown={(e) => { swipe.current = e.clientY; }}
          onPointerUp={(e) => { if (swipe.current != null) { const d = e.clientY - swipe.current; if (d < -24) setSheet(true); if (d > 24) setSheet(false); } swipe.current = null; }}
          className="flex min-h-[44px] w-full flex-col items-center justify-center"
        >
          <span className="h-1 w-10 rounded-full bg-ink/20" aria-hidden="true" />
          <span className="sr-only">{sheet ? "Hide order details" : "Show order details"}</span>
        </button>
        <div className="flex items-center gap-2 px-3 pb-2">
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto" role="list" aria-label="Your picks">
            {Array.from({ length: cap }, (_, i) => {
              const pk = picks[i];
              return pk ? (
                <span key={pk.id} role="listitem" className="shrink-0"><button type="button" onClick={() => focusPick(pk.id)} aria-label={"Pick " + (i + 1) + " at X " + pk.x + ", Y " + pk.y + ". Move or delete."} className={"flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full font-mono text-[14px] font-bold " + (pk.id === editing ? "bg-[#b44dff] text-white" : "bg-ink text-bone")}>{i + 1}</button></span>
              ) : (
                <span key={"e" + i} role="listitem" aria-label={"Pick " + (i + 1) + " not placed"} className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-dashed border-ink/25 font-mono text-[14px] text-ink/40">{i + 1}</span>
              );
            })}
          </div>
          <p className="shrink-0 text-[15px] font-medium tabular" data-total>{rand(p.priced.totalCents)}</p>
        </div>
        {sheet ? (
          <div id="stb-sheet" className="space-y-2 border-t border-rule px-3 py-3 text-[15px]">
            <div className="flex justify-between"><span>Subtotal · {p.priced.qty} {p.priced.qty === 1 ? "ticket" : "tickets"}</span><span className="font-mono">{rand(p.priced.subtotalCents)}</span></div>
            {p.priced.discountCents > 0 && p.priced.tier ? (
              <div className="flex justify-between text-persimmon"><span>Bulk discount · {pct(p.priced.tier.percent)}</span><span className="font-mono">−{rand(p.priced.discountCents)}</span></div>
            ) : null}
            <div className="flex justify-between font-semibold"><span>Total</span><span className="font-mono">{rand(p.priced.totalCents)}</span></div>
            {p.priced.next ? (
              <p className="rounded-2xl bg-paper-raised px-3 py-2 text-[14px]">Add {p.priced.next.need} more {p.priced.next.need === 1 ? "ticket" : "tickets"} for {pct(p.priced.next.tier.percent)} off your order.</p>
            ) : null}
            <a href={p.editHref ?? "/cart"} className="flex min-h-[44px] items-center justify-center rounded-full border border-ink">Edit basket</a>
          </div>
        ) : null}
      </div>
      <p aria-live="polite" className="sr-only" data-live>{live}</p>
    </div>
  );
}

/** Small screens get the immersive game; desktop keeps its layout. */
export function useIsMobile(): boolean {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 767px)");
    const f = () => setM(q.matches);
    f();
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);
  return m;
}

export const fitFor = fitScale;

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PrizeArt } from "@/components/prizes/PrizeArt";
import type { Pick } from "@/lib/basket";
import { PLAY } from "@/lib/copy";
import { engaged } from "@/lib/push/client";
import { tick } from "@/lib/sound";
import { centreOf, centredOn, coverScale, toScreen, variantWidth, type Pt, type Size, type Transform } from "@/lib/stb/coords";
import { PanZoom } from "@/lib/stb/panzoom";
import type { World } from "@/lib/worlds";

/** Next image optimiser URL for a width variant; the full master is the original file. */
export function variantSrc(src: string, w: 640 | 1280 | 2560 | "full"): string {
  return w === "full" ? src : "/_next/image?url=" + encodeURIComponent(src) + "&w=" + w + "&q=80";
}

const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Math.random()).slice(2));
const TAP = 16;

type Props = {
  prizeName: string;
  photo?: string;
  world: World;
  image: string;
  master: Size;
  focus: Pt | null;
  picks: Pick[];
  cap: number;
  onPicks: (p: Pick[]) => void;
  onClose: () => void;
  /** What to do once every pick for this prize is placed: the next prize, or pay. */
  after: { label: string; go: () => void; world?: World };
};

/**
 * The game, full screen on every device. The photo moves and the crosshair stays in the middle, so a finger
 * never covers the spot you are aiming at. A tap aims there; only the button (or Enter) locks a pick.
 */
export function Game({ prizeName, photo, world, image, master, focus, picks, cap, onPicks, onClose, after }: Props) {
  const root = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), lens = useRef<HTMLCanvasElement>(null);
  const coords = useRef<HTMLSpanElement>(null), gridEl = useRef<SVGPathElement>(null), lineEl = useRef<SVGPathElement>(null), photoEl = useRef<HTMLImageElement>(null);
  const pins = useRef(new Map<string, HTMLElement>()), pz = useRef<PanZoom | null>(null), raf = useRef(0), glideRaf = useRef(0);
  const [src, setSrc] = useState(() => variantSrc(image, 1280)), level = useRef<1280 | 2560 | "full">(1280);
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false);
  const [sel, setSel] = useState<string | null>(null), [fresh, setFresh] = useState<string | null>(null);
  const [tools, setTools] = useState(false), [grid, setGrid] = useState(false), [list, setList] = useState(false), [right, setRight] = useState(false), [aimed, setAimed] = useState(false);
  const [lines, setLines] = useState<{ a: Pt; b: Pt }[]>([]), [from, setFrom] = useState<Pt | null>(null);
  const [said, setSaid] = useState("");
  const full = picks.length >= cap, aiming = !full || sel !== null, n = picks.findIndex((p) => p.id === sel) + 1;

  // Straight to the DOM: no React render while the photo moves.
  const draw = useCallback(() => {
    raf.current = 0;
    const z = pz.current, l = layer.current, st = stage.current;
    if (!z || !l || !st) return;
    const { scale, tx, ty } = z.t, W = st.clientWidth, H = st.clientHeight, c = z.crosshair();
    l.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${scale})`;
    for (const p of picks) { const el = pins.current.get(p.id), s = toScreen(p, z.t); if (el) el.style.transform = `translate3d(${s.x}px,${s.y}px,0)`; }
    if (coords.current) coords.current.textContent = `X ${c.x} / Y ${c.y}`;
    if (gridEl.current) {
      const step = (master.width / 16) * scale, mod = (v: number) => ((v % step) + step) % step;
      let d = "";
      for (let x = mod(tx); x < W; x += step) d += `M${x} 0V${H}`;
      for (let y = mod(ty); y < H; y += step) d += `M0 ${y}H${W}`;
      gridEl.current.setAttribute("d", d);
    }
    if (lineEl.current) lineEl.current.setAttribute("d", [...lines, ...(from ? [{ a: from, b: c }] : [])].map((q) => { const a = toScreen(q.a, z.t), b = toScreen(q.b, z.t); return `M${a.x} ${a.y}L${b.x} ${b.y}`; }).join(""));
    const cv = lens.current, k = cv?.getContext("2d"), im = photoEl.current;
    if (cv && k && im?.complete && im.naturalWidth) {
      const D = Math.min(2, window.devicePixelRatio || 1), s = cv.clientWidth, ms = Math.max(scale * 2.4, s / (master.width * 0.16)), m = s / 2;
      if (cv.width !== Math.round(s * D)) cv.width = cv.height = Math.round(s * D);
      k.setTransform(D, 0, 0, D, 0, 0);
      k.fillStyle = "#071a1f"; k.fillRect(0, 0, s, s);
      k.drawImage(im, m - (c.x + 0.5) * ms, m - (c.y + 0.5) * ms, master.width * ms, master.height * ms);
      for (const p of picks) {
        if (p.id === sel) continue;
        k.beginPath(); k.arc(m + (p.x - c.x) * ms, m + (p.y - c.y) * ms, 5, 0, 7);
        k.fillStyle = "#1547ff"; k.fill(); k.lineWidth = 2; k.strokeStyle = "#eafff9"; k.stroke();
      }
      for (const [col, w] of [["#071a1f", 4.5], ["#1ff0c8", 2]] as const) {
        k.strokeStyle = col; k.lineWidth = w; k.beginPath();
        k.moveTo(0, m); k.lineTo(m - 7, m); k.moveTo(m + 7, m); k.lineTo(s, m); k.moveTo(m, 0); k.lineTo(m, m - 7); k.moveTo(m, m + 7); k.lineTo(m, s); k.stroke();
      }
    }
    // A sharper photo once the zoom needs it (1280, then 2560, then the full master).
    const want = variantWidth(scale, z.minScale, master, window.devicePixelRatio || 1), rank = { 1280: 0, 2560: 1, full: 2 } as const;
    if (rank[want] > rank[level.current]) {
      level.current = want;
      const next = variantSrc(image, want), pre = new Image();
      pre.onload = () => setSrc(next);
      pre.src = next;
    }
  }, [picks, sel, lines, from, master, image]);
  const drawRef = useRef(draw);
  const ask = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame(() => drawRef.current()); }, []);
  useLayoutEffect(() => { drawRef.current = draw; draw(); });

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const view = { width: el.clientWidth, height: el.clientHeight };
      if (!view.width || !view.height) return;
      if (pz.current) pz.current.setView(view);
      else {
        // Open filling the screen, so there are no empty bands; zooming out still shows the whole photo.
        const s = coverScale(view, master), f = focus ?? { x: master.width / 2, y: master.height / 2 };
        const hw = view.width / 2 / s, hh = view.height / 2 / s, c = { x: Math.min(master.width - hw, Math.max(hw, f.x)), y: Math.min(master.height - hh, Math.max(hh, f.y)) };
        pz.current = new PanZoom(master, view, centredOn(c, s, view));
      }
      drawRef.current();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [master, focus]);

  const glide = useCallback((to: Transform) => {
    const z = pz.current;
    if (!z) return;
    cancelAnimationFrame(glideRaf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { z.set(to); ask(); return; }
    const a = z.t, ca = centreOf(a, z.view), cb = centreOf(to, z.view), t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 320), e = 1 - (1 - k) ** 3;
      z.set(k < 1 ? centredOn({ x: ca.x + (cb.x - ca.x) * e, y: ca.y + (cb.y - ca.y) * e }, a.scale + (to.scale - a.scale) * e, z.view) : to);
      drawRef.current();
      if (k < 1) glideRaf.current = requestAnimationFrame(step);
    };
    glideRaf.current = requestAnimationFrame(step);
  }, [ask]);
  const zoom = (f: number) => { const z = pz.current; if (z) glide(centredOn(centreOf(z.t, z.view), Math.min(z.maxScale, Math.max(z.minScale, z.t.scale * f)), z.view)); };
  const aimAt = (p: Pt, scale?: number) => { const z = pz.current; if (z) glide(centredOn(p, Math.min(z.maxScale, scale ?? z.t.scale), z.view)); };
  const nudge = (dx: number, dy: number) => { cancelAnimationFrame(glideRaf.current); pz.current?.nudge(dx, dy); setAimed(true); drawRef.current(); };

  /** After the last pick, step back far enough to see them all. */
  const showAll = (all: Pick[]) => {
    const z = pz.current;
    if (!z || !all.length) return;
    const xs = all.map((p) => p.x), ys = all.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const cover = coverScale(z.view, master), need = Math.min((z.view.width - 60) / Math.max(1, x1 - x0), (z.view.height - 60) / Math.max(1, y1 - y0));
    const s = Math.max(z.minScale, Math.min(cover, need)), hw = z.view.width / 2 / s, hh = z.view.height / 2 / s;
    const mid = (v: number, h: number, size: number) => (size <= 2 * h ? size / 2 : Math.min(size - h, Math.max(h, v)));
    glide(centredOn({ x: mid((x0 + x1) / 2, hw, master.width), y: mid((y0 + y1) / 2, hh, master.height) }, s, z.view));
  };

  const lock = () => {
    const z = pz.current;
    if (!z || !ready || !aiming) return;
    cancelAnimationFrame(glideRaf.current);
    const c = z.crosshair();
    let all: Pick[], id: string;
    if (sel) {
      id = sel;
      all = picks.map((p) => (p.id === sel ? { ...p, x: c.x, y: c.y } : p));
      setSaid(`Pick ${n} moved to X ${c.x}, Y ${c.y}`);
      setSel(null);
    } else {
      id = newId();
      all = [...picks, { id, x: c.x, y: c.y }];
      setSaid(PLAY.mobileLocked(all.length));
      engaged("pick");
    }
    navigator.vibrate?.(12);
    tick("lock");
    setFresh(id);
    setAimed(true);
    onPicks(all);
    if (all.length >= cap) setTimeout(() => showAll(all), 520);
  };
  const select = (id: string | null) => {
    setSel(id);
    setList(false);
    setFresh(null);
    const p = picks.find((q) => q.id === id), z = pz.current;
    if (p && z) aimAt(p, Math.max(z.t.scale, coverScale(z.view, master) * 1.8));
  };
  const remove = (id: string) => { setSaid(`Pick ${picks.findIndex((q) => q.id === id) + 1} removed`); onPicks(picks.filter((q) => q.id !== id)); setSel(null); };

  // Fingers and mouse. PanZoom does the sums; a tap picks up a pin under it, or aims there.
  const at = (e: { clientX: number; clientY: number }) => { const r = stage.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("button, .gm-tools") || !pz.current) return;
    cancelAnimationFrame(glideRaf.current);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* not an active pointer */ }
    pz.current.down(e.pointerId, at(e));
  };
  const onMove = (e: React.PointerEvent) => { if (pz.current) { pz.current.move(e.pointerId, at(e)); ask(); } };
  const onUp = (e: React.PointerEvent) => {
    const z = pz.current;
    if (!z) return;
    const q = at(e), r = z.up(e.pointerId, e.timeStamp);
    setAimed(true);
    if (r.tap && !r.doubleTap) {
      const hit = picks.map((p) => { const s = toScreen(p, z.t); return { p, d: Math.hypot(s.x - q.x, s.y - q.y) }; }).filter((h) => h.d < (full ? TAP * 1.6 : TAP)).sort((a, b) => a.d - b.d)[0];
      if (hit && !from) select(hit.p.id);
      else if (aiming) aimAt({ x: (q.x - z.t.tx) / z.t.scale, y: (q.y - z.t.ty) / z.t.scale });
    }
    ask();
  };
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => { e.preventDefault(); const z = pz.current; if (z) { cancelAnimationFrame(glideRaf.current); z.zoomTo(z.t.scale * Math.exp(-e.deltaY * 0.0015)); ask(); } };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [ask]);

  // Keyboard, page scroll and focus.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    const dir = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number]>)[e.key], btn = (e.target as Element | null)?.closest?.("button, a");
    if (e.key === "Escape") { if (list) setList(false); else if (sel) setSel(null); else onClose(); }
    else if (e.key === "Tab" && root.current) {
      const f = Array.from(root.current.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], [tabindex='0']")).filter((x) => x.offsetParent), a = document.activeElement;
      if (e.shiftKey ? a === f[0] : a === f[f.length - 1]) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0])?.focus(); }
    } else if (dir) { e.preventDefault(); nudge(dir[0] * (e.shiftKey ? 10 : 1), dir[1] * (e.shiftKey ? 10 : 1)); }
    else if (btn) return;
    else if (e.key === "Enter") { e.preventDefault(); lock(); }
    else if (e.key === "+" || e.key === "=") zoom(1.5);
    else if (e.key === "-") zoom(1 / 1.5);
  };
  useEffect(() => {
    const html = document.documentElement, old = html.style.overflow, onKey = (e: KeyboardEvent) => keys.current(e);
    html.style.overflow = "hidden";
    stage.current?.focus({ preventScroll: true });
    window.addEventListener("keydown", onKey);
    return () => { html.style.overflow = old; window.removeEventListener("keydown", onKey); cancelAnimationFrame(raf.current); cancelAnimationFrame(glideRaf.current); raf.current = 0; };
  }, []);

  // Arrows: one pixel a press, and hold to keep going.
  const hold = useRef<{ t?: ReturnType<typeof setTimeout>; i?: ReturnType<typeof setInterval> }>({});
  const stop = () => { clearTimeout(hold.current.t); clearInterval(hold.current.i); hold.current = {}; };
  const start = (dx: number, dy: number) => { stop(); nudge(dx, dy); hold.current.t = setTimeout(() => { hold.current.i = setInterval(() => nudge(dx, dy), 50); }, 350); };
  useEffect(() => stop, []);

  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={`Spot the ball for ${prizeName}`} className="gm" data-stb-mobile>
      <div className="gm-top" data-world={world}>
        <span className="gm-art" aria-hidden="true"><PrizeArt photo={photo} alt="" word="" sizes="80px" /></span>
        <div><h1>{prizeName}</h1><p>Where was the ball?</p></div>
        <button type="button" onClick={onClose} aria-label="Close the game. Your picks are saved."><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" /></svg></button>
      </div>

      <div ref={stage} tabIndex={0} className="gm-stage" data-stage aria-label="The match photo. Drag to aim, or use the arrow keys. Plus and minus zoom. Enter locks your pick." role="application" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={(e) => { pz.current?.up(e.pointerId); }}>
        <div ref={layer} className="gm-layer" style={{ width: master.width, height: master.height }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={photoEl} src={src} alt="The match photo with the ball removed" width={master.width} height={master.height} draggable={false} onLoad={() => { setReady(true); setFailed(false); drawRef.current(); }} onError={() => { if (level.current !== "full") { level.current = "full"; setSrc(image); } else setFailed(true); }} />
        </div>
        {!ready ? <p className="gm-wait" role="status">{failed ? "The photo could not load. Check your connection and try again." : "Loading the photo"}</p> : null}
        <svg className="gm-over" aria-hidden="true">
          {grid ? <path ref={gridEl} stroke="#eafff9" strokeOpacity=".45" fill="none" /> : null}
          <path ref={lineEl} stroke="#1ff0c8" strokeWidth="2.5" fill="none" />
        </svg>
        {picks.map((p) => <span key={p.id} ref={(el) => { if (el) pins.current.set(p.id, el); else pins.current.delete(p.id); }} className="gm-pin" data-sel={p.id === sel ? "" : undefined} data-new={p.id === fresh ? "" : undefined} aria-hidden="true"><i /></span>)}

        {aiming && ready ? (
          <>
            <svg className="gm-cross" width="68" height="68" viewBox="-34 -34 68 68" aria-hidden="true">
              <g fill="none" stroke="#071a1f" strokeWidth="9"><circle r="17" /><path d="M-34 0H-7M7 0H34M0-34V-7M0 7V34" /></g>
              <g fill="none" stroke="#eafff9" strokeWidth="6"><circle r="17" /><path d="M-33 0H-8M8 0H33M0-33V-8M0 8V33" /></g>
              <g fill="none" stroke="#1547ff" strokeWidth="3"><circle r="17" /><path d="M-32 0H-9M9 0H32M0-32V-9M0 9V32" /></g>
              <circle r="2.6" fill="#071a1f" /><circle r="1.6" fill="#eafff9" />
            </svg>
            <button type="button" className="gm-lens" data-right={right ? "" : undefined} onClick={() => setRight(!right)} aria-label="Close-up of your aim. Press to move it to the other side." data-magnifier><canvas ref={lens} /></button>
          </>
        ) : null}
        {!aimed && ready && !full ? <p className="gm-hint">Drag the photo to aim</p> : null}

        <div className="gm-zoom">
          <button type="button" aria-expanded={tools} aria-controls="gm-tools" aria-label="Tools" onClick={() => setTools(!tools)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" /></svg></button>
          <button type="button" onClick={() => zoom(1.5)} aria-label="Zoom in">+</button>
          <button type="button" onClick={() => zoom(1 / 1.5)} aria-label="Zoom out">−</button>
        </div>
        <div id="gm-tools" className="gm-tools" hidden={!tools}>
          <span ref={coords} className="tabular" data-coords>X – / Y –</span>
          <div>{([["↑", 0, -1, "Nudge up"], ["←", -1, 0, "Nudge left"], ["↓", 0, 1, "Nudge down"], ["→", 1, 0, "Nudge right"]] as const).map(([g, dx, dy, label]) => (
            <button key={label} type="button" aria-label={label} onPointerDown={(e) => { e.preventDefault(); start(dx, dy); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onClick={(e) => { if (e.detail === 0) nudge(dx, dy); }} onContextMenu={(e) => e.preventDefault()}>{g}</button>
          ))}</div>
          <div>
            <button type="button" aria-pressed={grid} onClick={() => setGrid(!grid)}>Grid</button>
            <button type="button" aria-pressed={!!from} onClick={() => { const c = pz.current?.crosshair(); if (!c) return; if (from) { setLines([...lines.slice(-3), { a: from, b: c }]); setFrom(null); } else setFrom(c); }}>{from ? "End line" : "Line"}</button>
            {lines.length ? <button type="button" onClick={() => { setLines([]); setFrom(null); }}>Clear</button> : null}
          </div>
        </div>
      </div>

      <aside className="gm-list" data-open={list ? "" : undefined} aria-label="Your picks">
        <button type="button" className="gm-shut" onClick={() => setList(false)}>Close</button>
        <h2>Your picks</h2>
        {picks.length ? (
          <ol>{picks.map((p, i) => (
            <li key={p.id} data-sel={p.id === sel ? "" : undefined}>
              <button type="button" onClick={() => select(p.id === sel ? null : p.id)} aria-label={`Move pick ${i + 1}`}><i className="tabular">{i + 1}</i><span>{`Pick ${i + 1}`}<small className="tabular">{`X ${p.x}, Y ${p.y}`}</small></span></button>
              <button type="button" className="gm-link" onClick={() => remove(p.id)} aria-label={`Remove pick ${i + 1}`}>Remove</button>
            </li>
          ))}</ol>
        ) : <p>None yet. Aim at where the middle of the ball was, then lock your pick.</p>}
      </aside>

      <div className="gm-dock">
        <div className="gm-count">
          <p className="tabular" data-progress>{sel ? `Pick ${n}` : full ? "All placed" : <>{picks.length} <span>of {cap}</span></>}</p>
          <div data-many={cap > 12 ? "" : undefined} aria-hidden="true">{cap <= 30 ? Array.from({ length: cap }, (_, i) => <i key={i} data-on={i < picks.length ? "" : undefined} />) : null}</div>
          <button type="button" className="gm-link" onClick={() => setList(!list)} aria-expanded={list}>{picks.length ? "See picks" : "Picks"}</button>
        </div>
        <div className="gm-act">
          {sel ? <button type="button" className="gm-btn gm-btn--dark" onClick={() => remove(sel)}>Remove</button> : null}
          {aiming ? <button type="button" className="gm-btn" onClick={lock} disabled={!ready} data-main>{sel ? "Move it here" : `Lock pick ${picks.length + 1}`}</button>
            : <button type="button" className="gm-btn gm-btn--after" data-world={after.world} onClick={after.go} data-main>{after.label}</button>}
        </div>
      </div>
      <p aria-live="polite" className="sr-only" data-live>{said}</p>
    </div>
  );
}

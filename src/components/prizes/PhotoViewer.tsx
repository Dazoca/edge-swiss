"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Open = (i: number, x?: number, y?: number) => void;
const ViewerCtx = createContext<{ open: Open }>({ open: () => {} });
export const usePhotoViewer = () => useContext(ViewerCtx);

/** Provides the full-screen photo viewer for a prize's photos. It opens out of a ball where you pressed. */
export function PhotoViewerProvider({ photos, alt, children }: { photos: string[]; alt: string; children: ReactNode }) {
  const [index, setIndex] = useState<number | null>(null);
  const from = useRef<[number, number]>([0, 0]);
  const open = useCallback<Open>((i, x, y) => { from.current = [x || window.innerWidth / 2, y || window.innerHeight / 2]; setIndex(i); }, []);
  return (
    <ViewerCtx.Provider value={{ open }}>
      {children}
      {index !== null && photos.length > 0 ? <Viewer photos={photos} alt={alt} index={index} setIndex={setIndex} from={from.current} onClose={() => setIndex(null)} /> : null}
    </ViewerCtx.Provider>
  );
}

const ZOOM = 2.6;
type View = { z: number; x: number; y: number };
const REST: View = { z: 1, x: 0, y: 0 };

function Viewer({ photos, alt, index, setIndex, from, onClose }: { photos: string[]; alt: string; index: number; setIndex: (i: number) => void; from: [number, number]; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null), closeBtn = useRef<HTMLButtonElement>(null);
  const press = useRef<{ x: number; y: number; id: number; at: View; moved: number } | null>(null);
  const [view, setView] = useState(REST), [drag, setDrag] = useState(false);
  const n = photos.length;
  const show = useCallback((i: number) => { setView(REST); setIndex((i + n) % n); }, [n, setIndex]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null, root = document.documentElement, [x, y] = from;
    const old = root.style.overflow, body = document.body, pad = body.style.paddingRight, bar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (bar > 0) body.style.paddingRight = `${bar}px`;
    closeBtn.current?.focus({ preventScroll: true });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.current?.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(window.innerWidth, window.innerHeight)}px at ${x}px ${y}px)` }], { duration: 520, easing: "cubic-bezier(.6,0,.2,1)" });
    }
    return () => { root.style.overflow = old; body.style.paddingRight = pad; prev?.focus?.({ preventScroll: true }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "ArrowRight" && n > 1) { e.preventDefault(); show(index + 1); }
      else if (e.key === "ArrowLeft" && n > 1) { e.preventDefault(); show(index - 1); }
      else if (e.key === "Tab" && dialog.current) {
        const f = Array.from(dialog.current.querySelectorAll<HTMLElement>("button")), first = f[0], last = f[f.length - 1], on = document.activeElement;
        if (e.shiftKey ? on === first : on === last) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
        else if (!dialog.current.contains(on)) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, n, onClose, show]);

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (press.current) return;
    press.current = { x: e.clientX, y: e.clientY, id: e.pointerId, at: view, moved: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.moved = Math.max(p.moved, Math.hypot(dx, dy));
    if (p.moved < 6) return;
    setDrag(true);
    if (p.at.z > 1) {
      const mx = (window.innerWidth * (p.at.z - 1)) / 2, my = (window.innerHeight * (p.at.z - 1)) / 2;
      setView({ z: p.at.z, x: Math.max(-mx, Math.min(mx, p.at.x + dx)), y: Math.max(-my, Math.min(my, p.at.y + dy)) });
    } else setView({ z: 1, x: Math.abs(dx) >= Math.abs(dy) ? dx : 0, y: dy > Math.abs(dx) ? dy : 0 });
  };
  const up = (e: React.PointerEvent) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    setDrag(false);
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (e.type === "pointercancel") { if (p.at.z === 1) setView(REST); return; }
    if (p.moved < 6) setView(p.at.z > 1 ? REST : { z: ZOOM, x: (window.innerWidth / 2 - e.clientX) * (ZOOM - 1), y: (window.innerHeight / 2 - e.clientY) * (ZOOM - 1) });
    else if (p.at.z === 1) {
      if (dy > 90 && dy > Math.abs(dx)) onClose();
      else if (n > 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
      else setView(REST);
    }
  };

  return createPortal(
    <div ref={dialog} role="dialog" aria-modal="true" aria-label={`${alt} photos`} className="pv">
      <div className="pv-pic" data-zoom={view.z > 1 ? "" : undefined} data-drag={drag ? "" : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div key={index} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}>
          <Image src={photos[index]} alt={`${alt}, photo ${index + 1} of ${n}`} fill priority sizes="(min-width: 900px) 100vw, 200vw" quality={85} draggable={false} />
        </div>
      </div>
      <div className="pv-top"><span aria-live="polite">{n > 1 ? `${index + 1} of ${n}` : alt}</span><button ref={closeBtn} type="button" onClick={onClose}>Close</button></div>
      {n > 1 ? (
        <div className="pv-row"><div>
          {photos.map((p, i) => <button key={p} type="button" aria-label={`Photo ${i + 1}`} aria-current={i === index} onClick={() => show(i)}><Image src={p} alt="" fill sizes="64px" /></button>)}
        </div></div>
      ) : null}
    </div>,
    document.body,
  );
}

"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Ctx = { open: (i: number) => void; count: number };
const ViewerCtx = createContext<Ctx>({ open: () => {}, count: 0 });

const pad = (n: number) => String(n).padStart(2, "0");

/** Provides a full-screen photo viewer for a prize's uploaded photos. */
export function PhotoViewerProvider({ photos, label, alt, children }: { photos: string[]; label: string; alt: string; children: ReactNode }) {
  const [index, setIndex] = useState<number | null>(null);
  const open = useCallback((i: number) => setIndex(i), []);
  return (
    <ViewerCtx.Provider value={{ open, count: photos.length }}>
      {children}
      {index !== null && photos.length > 0 ? (
        <Viewer photos={photos} label={label} alt={alt} index={index} setIndex={setIndex} onClose={() => setIndex(null)} />
      ) : null}
    </ViewerCtx.Provider>
  );
}

/** Small button overlaid on the cover panel. */
export function ViewPhotosButton() {
  const { open, count } = useContext(ViewerCtx);
  if (count < 1) return null;
  return (
    <button
      type="button"
      onClick={() => open(0)}
      aria-label={`View photos, ${count} total`}
      className="edge-press absolute right-3 top-10 z-[5] inline-flex min-h-[36px] items-center gap-2 border border-[#f7f3ea]/70 bg-[#0b0f1f]/80 px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#f7f3ea] backdrop-blur-sm transition-colors hover:bg-[#f7f3ea] hover:text-[#0b0f1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4f04c]"
    >
      <span aria-hidden="true">⌖</span> View photos · 1/{count}
    </button>
  );
}

/** Consistent thumbnail tiles; each opens the viewer. */
export function PhotoGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const { open } = useContext(ViewerCtx);
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
      {photos.map((src, i) => (
        <button
          key={src}
          type="button"
          onClick={() => open(i)}
          aria-label={`Open photo ${i + 1} of ${photos.length} full screen`}
          className="group/tile relative block aspect-[4/3] cursor-zoom-in overflow-hidden border border-rule bg-[#e6e5e0] text-left transition-colors hover:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4bff]"
        >
          <Image src={src} alt={`${alt} — photo ${i + 1}`} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover/tile:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/tile:scale-100" />
          <span className="pointer-events-none absolute left-2 top-2 bg-[#0b0f1f]/75 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#f7f3ea]">{pad(i + 1)}</span>
          <span className="pointer-events-none absolute inset-0 flex items-end justify-end p-2 opacity-0 transition-opacity group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100">
            <span className="bg-[#0b0f1f] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#f7f3ea]">[ + View ]</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function Viewer({ photos, label, alt, index, setIndex, onClose }: { photos: string[]; label: string; alt: string; index: number; setIndex: (i: number) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const n = photos.length;
  const [dir, setDir] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const [reduce, setReduce] = useState(false);

  const go = useCallback((d: number) => {
    if (n < 2) return;
    setDir(d);
    setIndex((index + d + n) % n);
  }, [index, n, setIndex]);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const prev = document.activeElement as HTMLElement | null;
    const body = document.body;
    const oldOverflow = body.style.overflow;
    const oldPad = body.style.paddingRight;
    const sb = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (sb > 0) body.style.paddingRight = `${sb}px`;
    closeBtn.current?.focus();
    return () => {
      body.style.overflow = oldOverflow;
      body.style.paddingRight = oldPad;
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if (e.key === "Tab" && dialog.current) {
        const f = Array.from(dialog.current.querySelectorAll<HTMLElement>("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])"));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        else if (!dialog.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // Preload neighbours
  useEffect(() => {
    if (n < 2) return;
    for (const d of [1, -1]) {
      const img = new window.Image();
      img.src = photos[(index + d + n) % n];
    }
  }, [index, n, photos]);

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!start.current || start.current.id !== e.pointerId) return;
    setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
  };
  const onUp = (e: React.PointerEvent) => {
    if (!start.current || start.current.id !== e.pointerId) return;
    const dx = e.clientX - start.current.x, dy = e.clientY - start.current.y;
    start.current = null;
    setDrag({ x: 0, y: 0 });
    const T = 60;
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose();
    else if (Math.abs(dx) > T && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };

  const ctl = "edge-press inline-flex h-11 w-11 items-center justify-center border border-[#f7f3ea]/40 font-mono text-[15px] text-[#f7f3ea] transition-colors hover:border-[#7a8cff] hover:text-[#7a8cff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4f04c] disabled:opacity-30";
  const dragging = drag.x !== 0 || drag.y !== 0;
  const tx = reduce ? 0 : drag.y > Math.abs(drag.x) ? 0 : drag.x;
  const ty = reduce ? 0 : drag.y > Math.abs(drag.x) ? Math.max(0, drag.y) : 0;

  const node = (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`${alt} photos`}
      className="fixed inset-0 z-[100] flex flex-col bg-[#0b0f1f] text-[#f7f3ea]"
      style={{ opacity: ty ? Math.max(0.4, 1 - ty / 400) : 1 }}
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#f7f3ea]/20 px-4 py-3 md:px-6">
        <p className="font-mono text-[12px] uppercase tracking-[0.08em]" aria-live="polite">
          <span className="text-[#f7f3ea]">{label}</span> · {index + 1}/{n}
        </p>
        <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close photo viewer" className={ctl}>
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div
        className="relative min-h-0 flex-1 touch-none select-none"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#f7f3ea]/50 md:left-6 md:top-6" />
        <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#f7f3ea]/50 md:right-6 md:top-6" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#f7f3ea]/50 md:bottom-6 md:left-6" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#f7f3ea]/50 md:bottom-6 md:right-6" />
        <div
          key={reduce ? undefined : index}
          className={`absolute inset-4 md:inset-10 ${!reduce && !dragging && dir !== 0 ? (dir > 0 ? "edge-lb-in-r" : "edge-lb-in-l") : ""}`}
          style={{ transform: `translate(${tx}px, ${ty}px)`, transition: dragging || reduce ? "none" : "transform 200ms ease-out" }}
        >
          <Image
            src={photos[index]}
            alt={`${alt} — photo ${index + 1} of ${n}`}
            fill
            priority
            sizes="100vw"
            quality={90}
            draggable={false}
            className="object-contain"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[#f7f3ea]/20 px-4 py-3 md:px-6">
        <button type="button" onClick={() => go(-1)} disabled={n < 2} aria-label="Previous photo" className={ctl}>
          <span aria-hidden="true">←</span>
        </button>
        <p className="hidden font-mono text-[11px] uppercase tracking-[0.08em] text-[#f7f3ea]/50 md:block">← → to browse · Esc to close</p>
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#f7f3ea]/50 md:hidden">Swipe · ↓ to close</p>
        <button type="button" onClick={() => go(1)} disabled={n < 2} aria-label="Next photo" className={ctl}>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
  return createPortal(node, document.body);
}

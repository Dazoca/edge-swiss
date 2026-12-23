"use client";

import { useEffect, useRef, useState } from "react";
import { fitScale, pickAt, toScreen, type Pt, type Size, type Transform } from "@/lib/stb/coords";

/**
 * One-pick board for practice and the daily challenge. Uses the same master-pixel coordinates as the
 * paid game (shared toImage/toScreen via pickAt), the whole photo fitted in view, and the same lock moment:
 * pin drop + lime ring + short haptic.
 */
export function PickBoard({ image, m, disabled, onLock, lockLabel = "Lock pick" }: {
  image: string; m: Size; disabled?: boolean; onLock: (p: Pt) => void; lockLabel?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [pending, setPending] = useState<Pt | null>(null);
  const [locked, setLocked] = useState<Pt | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const view = { width: w, height: (w * m.height) / m.width };
  const t: Transform = { scale: w ? fitScale(view, m) : 1, tx: 0, ty: 0 };
  const shown = locked ?? pending;
  const s = shown && w ? toScreen(shown, t) : null;

  function place(e: React.PointerEvent<HTMLDivElement>) {
    if (disabled || locked) return;
    const r = e.currentTarget.getBoundingClientRect();
    setPending(pickAt({ x: e.clientX - r.left, y: e.clientY - r.top }, t, m));
  }
  function lock() {
    if (!pending || locked) return;
    setLocked(pending);
    if (typeof navigator !== "undefined") navigator.vibrate?.(10);
    window.setTimeout(() => onLock(pending), 650); // let the pin land first
  }

  return (
    <div className="max-w-[1040px]">
      <div ref={box} onPointerDown={place} data-board
        className={`relative w-full select-none overflow-hidden bg-ink ${disabled || locked ? "" : "cursor-crosshair"}`}
        style={{ aspectRatio: `${m.width} / ${m.height}`, touchAction: "manipulation" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="Spot-the-ball practice photo" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full" />
        {s && (
          <div className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${s.x}px, ${s.y}px)` }} aria-hidden="true">
            {locked ? (
              <>
                <span className="eg-pindrop absolute -left-[13px] -top-[13px] block h-[26px] w-[26px] rounded-full border-2 border-black bg-lime" />
                <span className="eg-pinring" />
              </>
            ) : (
              <>
                <span className="absolute -left-[22px] top-0 h-px w-[44px] bg-white mix-blend-difference" />
                <span className="absolute -top-[22px] left-0 h-[44px] w-px bg-white mix-blend-difference" />
                <span className="absolute -left-[9px] -top-[9px] h-[18px] w-[18px] rounded-full border-2 border-white" />
              </>
            )}
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={lock} disabled={!pending || !!locked || disabled} data-lock
          className="inline-flex min-h-[48px] items-center bg-signal px-6 font-mono text-[13px] font-semibold uppercase tracking-[0.06em] text-white transition-opacity disabled:opacity-40">
          {locked ? "Locked" : lockLabel}
        </button>
        <p className="font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted" aria-live="polite">
          {locked ? "Pick locked" : pending ? `Pick at ${pending.x}, ${pending.y}` : "Tap where you think the ball's centre is"}
        </p>
      </div>
    </div>
  );
}

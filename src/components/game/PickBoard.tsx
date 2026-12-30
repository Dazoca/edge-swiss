"use client";

import { useEffect, useRef, useState } from "react";
import { fitScale, pickAt, toScreen, type Pt, type Size, type Transform } from "@/lib/stb/coords";
import { tick } from "@/lib/sound";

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
  const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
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
    const xy = { x: e.clientX - r.left, y: e.clientY - r.top };
    setPending(pickAt(xy, t, m));
    setHover(xy);
    tick("snap");
  }
  function track(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return; // touch has no hover; the crosshair follows the tap
    const r = e.currentTarget.getBoundingClientRect();
    setHover({ x: e.clientX - r.left, y: e.clientY - r.top });
  }
  function lock() {
    if (!pending || locked) return;
    setLocked(pending);
    tick("lock");
    if (typeof navigator !== "undefined") navigator.vibrate?.(10);
    window.setTimeout(() => onLock(pending), 650); // let the pin land first
  }

  return (
    <div className="max-w-[1040px]">
      <div ref={box} onPointerDown={place}
        onPointerMove={track}
        onPointerLeave={() => setHover(null)} data-board
        className={`relative w-full select-none overflow-hidden bg-ink ${disabled || locked ? "" : "cursor-crosshair"}`}
        style={{ aspectRatio: `${m.width} / ${m.height}`, touchAction: "manipulation" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="Spot-the-ball practice photo" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full" />
        {w > 0 && (hover || s) ? (() => {
          const at = locked && s ? s : hover ?? s!;
          const L = 108, Z = 2.4;
          const iw = w * Z, ih = ((w * m.height) / m.width) * Z;
          return (
            <div className="pointer-events-none absolute z-10 overflow-hidden rounded-full border border-bone bg-ink shadow-[0_8px_24px_rgba(0,0,0,.45)]"
              style={{ width: L, height: L, left: at.x - L / 2, top: at.y - L - 34 }} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" draggable={false} className="absolute left-0 top-0 max-w-none origin-top-left"
                style={{ width: iw, height: ih, left: L / 2 - (at.x / w) * iw, top: L / 2 - (at.y / (ih / Z)) * ih }} />
              <span className="absolute left-1/2 top-0 h-full w-px bg-persimmon" /><span className="absolute left-0 top-1/2 h-px w-full bg-persimmon" />
            </div>
          );
        })() : null}
        {s && (
          <div className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${s.x}px, ${s.y}px)` }} aria-hidden="true">
            {locked ? (
              <>
                <span className="eg-pindrop absolute -left-[13px] -top-[13px] block h-[26px] w-[26px] rounded-full border-2 border-black bg-[#1ff0c8]" />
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
          className="inline-flex min-h-[48px] items-center bg-ink px-6 text-[16px] font-medium tracking-[-0.01em] text-bone transition-opacity disabled:opacity-40">
          {locked ? "Locked" : lockLabel}
        </button>
        <p className="text-[14px] leading-snug text-taupe" aria-live="polite">
          {locked ? "Pick locked" : pending ? `Pick at ${pending.x}, ${pending.y}` : "Tap where you think the ball's centre is"}
        </p>
      </div>
    </div>
  );
}

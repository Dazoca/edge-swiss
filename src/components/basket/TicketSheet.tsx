"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { basket } from "@/lib/basket";
import { openBasketDrawer } from "./BasketDrawer";
import { rand } from "@/lib/utils";
import { pct, priceOrder, type DiscountTier } from "@/lib/discount";

const BUNDLES = [1, 5, 10, 25];
const MAX = 100;

/** design.md v2 · section 7: the ticket picker, in a bottom sheet (side panel on desktop). */
export function TicketSheet({
  open, onClose, slug, name, priceCents, closesLabel, tiers = [], stay = false,
}: {
  stay?: boolean; open: boolean; onClose: () => void; slug: string; name?: string; priceCents: number; closesLabel?: string; tiers?: DiscountTier[];
}) {
  const [qty, setQty] = useState(5);
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [drag, setDrag] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<Element | null>(null);
  const startY = useRef<number | null>(null);
  const router = useRouter();

  // Mount, then animate in (280ms); animate out (220ms), then unmount.
  useEffect(() => {
    if (open) {
      trigger.current = document.activeElement;
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), 220);
    return () => clearTimeout(t);
  }, [open]);

  // Focus in on open, back to the trigger on close; Escape closes; lock page scroll.
  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      (trigger.current as HTMLElement | null)?.focus?.();
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  const subtotal = qty * priceCents;
  const priced = priceOrder(tiers, qty, subtotal);
  const label = `Add ${qty} ${qty === 1 ? "ticket" : "tickets"} · ${rand(priced.totalCents)}`;

  return createPortal(
    <div className="edge-sheet-root" role="presentation">
      <div
        className="edge-sheet-scrim"
        style={{ opacity: shown ? 1 : 0, transitionDuration: shown ? "280ms" : "220ms" }}
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={`Choose tickets${name ? " for " + name : ""}`}
        tabIndex={-1}
        className="edge-sheet"
        data-shown={shown ? "" : undefined}
        style={{
          transform: shown ? `translateY(${drag}px)` : undefined,
          transitionDuration: drag ? "0ms" : shown ? "280ms" : "220ms",
        }}
        onTouchStart={(e) => { startY.current = e.touches[0].clientY; }}
        onTouchMove={(e) => {
          if (startY.current == null) return;
          const scroller = panel.current?.querySelector(".edge-sheet__body");
          if (scroller && scroller.scrollTop > 0) return;
          setDrag(Math.max(0, e.touches[0].clientY - startY.current));
        }}
        onTouchEnd={() => {
          if (drag > 90) onClose();
          setDrag(0);
          startY.current = null;
        }}
      >
        <div className="edge-sheet__handle" aria-hidden />
        <button type="button" onClick={onClose} className="edge-sheet__close" aria-label="Close">×</button>

        <div className="edge-sheet__body">
          {name ? <p className="text-[22px] leading-[1.2] tracking-[-0.01em] text-ink pr-12">{name}</p> : null}
          {closesLabel ? <p className="label mt-2">{closesLabel}</p> : null}

          <div className="mt-6 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Bundles">
            {BUNDLES.map((n) => {
              const p = priceOrder(tiers, n, n * priceCents);
              const active = qty === n;
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setQty(n)}
                  className="edge-bundle"
                  data-active={active ? "" : undefined}
                >
                  <span className="tabular font-display text-[44px] font-medium leading-[0.9] tracking-[-0.04em]">{n}</span>
                  <span className="mt-auto text-[14px] leading-[1.4]">
                    <span className="tabular block">{rand(p.totalCents)}</span>
                    <span className="block opacity-70">{p.tier ? `${pct(p.tier.percent)} off` : n === 1 ? "One pick" : "No discount"}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <button type="button" className="edge-step" aria-label="One fewer ticket" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <p className="text-center">
              <span className="tabular block font-display text-[44px] font-medium leading-none tracking-[-0.04em]" aria-live="polite">{qty}</span>
              <span className="label mt-1 block">{qty === 1 ? "ticket" : "tickets"} · {rand(priceCents)} each</span>
            </p>
            <button type="button" className="edge-step" aria-label="One more ticket" disabled={qty >= MAX} onClick={() => setQty((q) => Math.min(MAX, q + 1))}>+</button>
          </div>

          {priced.tier ? (
            <p className="mt-4 text-center text-[14px] text-taupe">
              <s className="tabular">{rand(subtotal)}</s> · {pct(priced.tier.percent)} bulk discount applied
            </p>
          ) : priced.next ? (
            <p className="mt-4 text-center text-[14px] text-taupe">
              Add {priced.next.need} more for {pct(priced.next.tier.percent)} off
            </p>
          ) : null}
          <p className="mt-4 text-[14px] leading-[1.4] text-taupe">One ticket is one pick. You place your picks in the game and pay there.</p>
        </div>

        <div className="edge-sheet__foot">
          <button
            type="button"
            className="flex h-[52px] w-full items-center justify-center bg-ink px-6 text-[16px] font-medium text-bone"
            onClick={() => { basket.add(slug, qty); onClose(); if (!stay) setTimeout(() => openBasketDrawer(), 80); }}
          >
            <span className="tabular whitespace-nowrap">{label}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { basket, useBasket, useHydrated, ticketCount } from "@/lib/basket";
import { useMember } from "@/lib/member";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button, TextLink } from "@/components/raster/Button";
import { DiscountRows } from "./Discount";
import { PointsRow, usePointsRedemption } from "./PointsToggle";
import { priceOrder, type DiscountTier } from "@/lib/discount";
import { rand, randShort } from "@/lib/utils";
import { CART } from "@/lib/copy";

export type DrawerRow = { slug: string; prizeSlug: string; prizeName: string; number: string; priceCents: number; valueCents: number; photo?: string };

const OPEN_EVENT = "edge:basket-open";

/** Open the basket drawer from anywhere (header pill, ticket sheet, "view basket"). */
export function openBasketDrawer() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_EVENT));
}

/**
 * The basket as a drawer: the current page stays behind a scrim, so adding a ticket and
 * getting on with your picks never leaves what you were doing. The full /cart page stays
 * as the deep link and the fallback for anyone who wants the house notes and trust marks.
 */
export function BasketDrawer({ rows, tiers = [] }: { rows: DrawerRow[]; tiers?: DiscountTier[] }) {
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<Element | null>(null);
  const b = useBasket();
  const ready = useHydrated();
  const { member, ready: memberReady } = useMember();
  const router = useRouter();

  // Open from anywhere.
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, on);
    return () => window.removeEventListener(OPEN_EVENT, on);
  }, []);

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

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      (trigger.current as HTMLElement | null)?.focus?.();
    };
  }, [mounted]);

  // Drop lines for prizes that are no longer live (shared rule with the cart page).
  useEffect(() => {
    if (!ready || rows.length === 0) return;
    const live = new Set(rows.map((r) => r.slug));
    Object.keys(b.items).forEach((slug) => { if (!live.has(slug)) basket.remove(slug); });
  }, [ready, rows, b.items]);

  // All the derived values and the one hook call run before the early return, so the
  // hook order is the same on every render (a hook after a conditional return throws).
  const byslug = new Map(rows.map((r) => [r.slug, r]));
  const lines = Object.entries(b.items)
    .filter(([, q]) => q > 0)
    .map(([slug, qty]) => ({ slug, qty, row: byslug.get(slug) }))
    .filter((l): l is { slug: string; qty: number; row: DrawerRow } => !!l.row);
  const tickets = ticketCount(b);
  const subtotal = lines.reduce((a, l) => a + l.qty * l.row.priceCents, 0);
  const priced = priceOrder(tiers, tickets, subtotal);
  const points = usePointsRedemption(priced.totalCents);
  const payable = member ? points.r.totalCents : priced.totalCents;
  const needsAccount = memberReady && !member;
  const empty = ready && lines.length === 0;

  if (!mounted) return null;

  const close = () => setOpen(false);
  const goPlay = () => { close(); router.push(needsAccount ? "/join?next=/play" : "/play"); };

  return createPortal(
    <div className="edge-drawer" data-open={shown} role="dialog" aria-modal="true" aria-label="Your basket">
      <button type="button" className="edge-drawer__scrim" aria-label="Close basket" onClick={close} tabIndex={-1} />
      <div ref={panel} tabIndex={-1} className="edge-drawer__panel edge-lift">
        <header className="edge-drawer__head">
          <MetaLabel className="text-ink">Your basket</MetaLabel>
          <button type="button" className="edge-drawer__close" onClick={close} aria-label="Close basket">Close</button>
        </header>

        {!ready ? null : empty ? (
          <div className="edge-drawer__empty">
            <p className="edge-drawer__emptytitle">Your basket is empty</p>
            <p className="mt-3 max-w-[34ch] text-[14px] leading-[1.5] text-taupe">{CART.emptyLead}</p>
            <div className="mt-6"><Button href="/#prizes" variant="ink" size="md">See the prizes →</Button></div>
            <TextLink href="/account/entries" className="mt-4">View your entries →</TextLink>
          </div>
        ) : (
          <>
            <ul className="edge-drawer__lines">
              {lines.map(({ slug, qty, row }) => (
                <li key={slug} className="edge-dl">
                  <span className="edge-dl__img">
                    {row.photo ? <Image src={row.photo} alt="" fill sizes="84px" className="object-cover" /> : null}
                  </span>
                  <span className="edge-dl__body">
                    <span className="edge-dl__top">
                      <MetaLabel>{row.number}</MetaLabel>
                      <button type="button" className="edge-dl__remove" onClick={() => basket.remove(slug)} aria-label={`Remove ${row.prizeName}`}>Remove</button>
                    </span>
                    <span className="edge-dl__name">{row.prizeName}</span>
                    <span className="edge-dl__meta">Worth {randShort(row.valueCents)} · {rand(row.priceCents)} a ticket</span>
                    <span className="edge-dl__foot">
                      <span className="edge-drawer__qty">
                        <button type="button" aria-label={`Remove one ${row.prizeName} ticket`} onClick={() => basket.setQty(slug, qty - 1)}>−</button>
                        <span key={qty} className="edge-tick tabular">{qty}</span>
                        <button type="button" aria-label={`Add one ${row.prizeName} ticket`} onClick={() => basket.add(slug, 1)}>+</button>
                      </span>
                      <span className="edge-dl__price tabular">{rand(qty * row.priceCents)}</span>
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="edge-drawer__foot">
              <DiscountRows priced={priced} className="mb-1" />
              {member ? <PointsRow afterBulkCents={priced.totalCents} className="mb-1 border-t border-rule pt-2" showToPay /> : null}
              <div className="edge-drawer__total">
                <span className="text-[15px] font-medium">Total</span>
                <span key={payable} className="edge-tick tabular edge-drawer__figure">{rand(payable)}</span>
              </div>
              <div className="mt-4">
                <Button onClick={goPlay} variant="signal" block>{tickets > 0 ? "Proceed to play →" : "See the prizes →"}</Button>
              </div>
              {needsAccount ? <p className="mt-3 text-[13px] leading-[18px] text-ink">{CART.needAccount}</p> : null}
              <p className="mt-2 text-[13px] leading-[18px] text-taupe">{CART.next}</p>
              <div className="mt-4 border-t border-rule pt-3">
                <TextLink href="/cart" className="text-[14px]">View full basket →</TextLink>
              </div>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

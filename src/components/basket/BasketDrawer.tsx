"use client";

import { Roll } from "@/components/motion/Roll";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { basket, useBasket, useHydrated, ticketCount } from "@/lib/basket";
import { useMember } from "@/lib/member";
import { BasketTicket, DiscountBalls } from "./BasketTicket";
import { Deals, lastAdded } from "./Deals";
import { PointsRow, usePointsRedemption } from "./PointsToggle";
import { pct, priceOrder, type DiscountTier } from "@/lib/discount";
import { money } from "@/lib/utils";
import type { World } from "@/lib/worlds";
import { CART } from "@/lib/copy";

export type DrawerRow = { slug: string; prizeSlug: string; prizeName: string; number: string; priceCents: number; valueCents: number; photo?: string; world: World };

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
  const left = tickets - lines.reduce((a, l) => a + Math.min(b.picks[l.slug]?.length ?? 0, l.qty), 0);
  const empty = ready && lines.length === 0;

  if (!mounted) return null;

  const close = () => setOpen(false);
  const goPlay = () => { close(); router.push(needsAccount ? "/join?next=/play" : left ? "/play" : "/checkout"); };

  return createPortal(
    <div className="edge-drawer" data-open={shown} role="dialog" aria-modal="true" aria-label="Your basket">
      <button type="button" className="edge-drawer__scrim" aria-label="Close basket" onClick={close} tabIndex={-1} />
      <div ref={panel} tabIndex={-1} className="edge-drawer__panel dw">
        <header className="dw-head"><h2>Your basket</h2><button type="button" onClick={close}>Close</button></header>
        {!ready ? null : empty ? (
          <div className="dw-list">
            <p className="dw-empty">It is empty. Choose a prize and add a ticket. One ticket is one pick.</p>
            <Link href="/prizes" className="fb-btn" onClick={close}>See the prizes</Link>
          </div>
        ) : (
          <>
            <div className="dw-list">
              <ul className="bk-list">{lines.map(({ slug, row }) => <BasketTicket key={slug} small slug={slug} prizeSlug={row.prizeSlug} name={row.prizeName} photo={row.photo} priceCents={row.priceCents} world={row.world} onLeave={close} />)}</ul>
              <DiscountBalls tiers={tiers} priced={priced} />
              <Deals rows={rows} tiers={tiers} slug={lastAdded(b.items)} />
            </div>
            <div className="dw-end">
              {member ? <PointsRow afterBulkCents={priced.totalCents} /> : null}
              <div className="dw-sum"><span>{`${tickets} ${tickets === 1 ? "ticket" : "tickets"}`}{priced.tier ? `, ${pct(priced.tier.percent)} off` : ""}</span><b className="score"><Roll value={money(payable)} /></b></div>
              <button type="button" className="fb-btn" onClick={goPlay}>{!left ? "Check and pay" : left < tickets ? `Place ${left} more ${left === 1 ? "pick" : "picks"}` : "Place your picks"}</button>
              {needsAccount ? <p>{CART.needAccount}</p> : null}
              <Link href="/cart" className="fb-link" onClick={close}>See the full basket</Link>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

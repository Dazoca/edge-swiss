"use client";

import { Roll } from "@/components/motion/Roll";
import { useEffect } from "react";
import Link from "next/link";
import { TextLink } from "@/components/raster/Button";
import { basket, useBasket, useHydrated } from "@/lib/basket";
import { useMember } from "@/lib/member";
import { money } from "@/lib/utils";
import { PlayResponsibly } from "@/components/trust/PlayResponsibly";
import { PaymentTrust } from "@/components/trust/PaymentTrust";
import { CART } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";
import { priceOrder, type DiscountTier } from "@/lib/discount";
import { PressTitle } from "@/components/motion/PressTitle";
import { worldOf } from "@/lib/worlds";
import { BasketTicket, DiscountBalls, SumRows } from "./BasketTicket";
import { PointsRow, usePointsRedemption } from "./PointsToggle";

/** The basket as real tickets: one per prize, in the prize's colour, with a dot for every pick still to place. */
export function BasketView({ rows, tiers = [] }: { rows: PlayRow[]; tiers?: DiscountTier[] }) {
  const b = useBasket();
  const ready = useHydrated();
  const { member, ready: memberReady } = useMember();
  const needsAccount = memberReady && !member;
  const lines = rows.filter((r) => (b.items[r.slug] ?? 0) > 0);
  // Drop closed or unknown prizes so the header and tab-bar counts match this page.
  useEffect(() => {
    if (!ready || rows.length === 0) return;
    const live = new Set(rows.map((r) => r.slug));
    Object.keys(b.items).forEach((slug) => { if (!live.has(slug)) basket.remove(slug); });
  }, [ready, rows, b.items]);
  const tickets = lines.reduce((a, r) => a + b.items[r.slug], 0);
  const priced = priceOrder(tiers, tickets, lines.reduce((a, r) => a + b.items[r.slug] * r.priceCents, 0));
  const total = priced.totalCents;
  const points = usePointsRedemption(total);
  const payable = member ? points.r.totalCents : total;
  const empty = ready && lines.length === 0;

  const placed = lines.reduce((a, r) => a + Math.min(b.picks[r.slug]?.length ?? 0, b.items[r.slug]), 0);

  const left = tickets - placed, href = needsAccount ? "/join?next=/play" : left ? "/play" : "/checkout";
  const go = !left ? "Check and pay" : placed ? `Place ${left} more ${left === 1 ? "pick" : "picks"}` : "Place your picks";

  return (
    <main className="bk">
      <PressTitle lines={[{ text: "Your basket" }]} />
      {!ready ? <div className="min-h-[40vh]" /> : empty ? (
        <div className="bk-empty">
          <p>It is empty. Choose a prize and add a ticket. One ticket is one pick.</p>
          <div className="bk-links"><Link href="/prizes" className="fb-btn" data-ball="blue">See the prizes →</Link><TextLink href="/account/entries">Your entries →</TextLink></div>
        </div>
      ) : (
        <div className="bk-grid">
          <div>
            <ul className="bk-list">
              {lines.map((r) => <BasketTicket key={r.slug} slug={r.slug} prizeSlug={r.prizeSlug} name={r.prizeName} photo={r.photo} word={r.word} priceCents={r.priceCents} world={worldOf(rows, r.slug)} />)}
            </ul>
            <DiscountBalls tiers={tiers} priced={priced} />
            <div className="mt-6"><TextLink href="/prizes">Add another prize →</TextLink></div>
          </div>

          <aside className="bk-sum">
            <p>To pay</p>
            <b className="bk-total score"><Roll value={money(payable)} /></b>
            <SumRows priced={priced} />
            {member ? <PointsRow afterBulkCents={total} className="mt-2 border-t border-rule pt-2" /> : null}
            <Link href={href} className="fb-btn bk-go">{go}</Link>
            <p className="mt-4">Place one pick for each ticket first. You pay after your last pick.</p>
            {needsAccount ? <p className="mt-3 text-[14px] text-taupe" data-gate-note>{CART.needAccount}</p> : null}
            <PaymentTrust className="mt-8" />
            <PlayResponsibly className="mt-3" />
          </aside>
          <div className="stick"><b className="tabular"><Roll value={money(payable)} /></b><Link href={href} className="fb-btn">{go}</Link></div>
        </div>
      )}
    </main>
  );
}

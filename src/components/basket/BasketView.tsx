"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TextLink } from "@/components/raster/Button";
import { basket, useBasket, useHydrated } from "@/lib/basket";
import { useMember } from "@/lib/member";
import { rand, randShort } from "@/lib/utils";
import { PlayResponsibly } from "@/components/trust/PlayResponsibly";
import { PaymentTrust } from "@/components/trust/PaymentTrust";
import { CART } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";
import { priceOrder, type DiscountTier } from "@/lib/discount";
import { PressTitle } from "@/components/motion/PressTitle";
import { PrizeArt } from "@/components/prizes/PrizeArt";
import { worldOf } from "@/lib/worlds";
import { DiscountRows } from "./Discount";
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
              {lines.map((r) => {
                const qty = b.items[r.slug], done = Math.min(b.picks[r.slug]?.length ?? 0, qty), dots = Math.min(qty, 20);
                return (
                  <li key={r.slug} className="tk" data-world={worldOf(rows, r.slug)}>
                    <Link href={`/prizes/${r.prizeSlug}`} className="tk-art" aria-label={r.prizeName}><PrizeArt photo={r.photo} alt="" word={r.word} sizes="220px" /></Link>
                    <div className="tk-main">
                      <Link href={`/prizes/${r.prizeSlug}`} className="tk-name">{r.prizeName}</Link>
                      <p>Worth {randShort(r.valueCents)}</p>
                      <div className="tk-dots" role="img" aria-label={`${done} of ${qty} picks placed`}>{Array.from({ length: dots }, (_, i) => <i key={i} data-on={i < done ? "" : undefined} />)}{qty > dots ? <span className="tabular">+{qty - dots}</span> : null}</div>
                      <button type="button" className="tk-remove" onClick={() => basket.remove(r.slug)} aria-label={`Remove ${r.prizeName}`}>Remove</button>
                    </div>
                    <div className="tk-stub">
                      <b className="tabular">{rand(qty * r.priceCents).replace(".00", "")}</b>
                      <div className="tk-qty">
                        <button type="button" aria-label={`Remove one ${r.prizeName} ticket`} onClick={() => basket.setQty(r.slug, qty - 1)}>−</button>
                        <span className="tabular" aria-live="polite">{qty}</span>
                        <button type="button" aria-label={`Add one ${r.prizeName} ticket`} onClick={() => basket.add(r.slug, 1)}>+</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6"><TextLink href="/prizes">Add another prize →</TextLink></div>
          </div>

          <aside className="bk-sum">
            <p>{tickets} {tickets === 1 ? "ticket" : "tickets"}, {lines.length} {lines.length === 1 ? "prize" : "prizes"}</p>
            <b className="bk-total tabular">{rand(payable).replace(".00", "")}</b>
            <DiscountRows priced={priced} className="mt-2" />
            {member ? <PointsRow afterBulkCents={total} className="mt-2 border-t border-rule pt-2" showToPay /> : null}
            <p className="mt-4">{placed ? `${placed} of ${tickets} picks placed. You pay after your last pick.` : "Next, place one pick for each ticket. You pay after your last pick."}</p>
            <Link href={needsAccount ? "/join?next=/play" : "/play"} className="fb-btn bk-go">Place your picks →</Link>
            {needsAccount ? <p className="mt-3 text-[14px] text-taupe" data-gate-note>{CART.needAccount}</p> : null}
            <PaymentTrust className="mt-8" />
            <PlayResponsibly className="mt-3" />
          </aside>
        </div>
      )}
    </main>
  );
}

"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button, TextLink } from "@/components/raster/Button";
import { basket, useBasket, useHydrated } from "@/lib/basket";
import { useMember } from "@/lib/member";
import { rand, randShort } from "@/lib/utils";
import { PlayResponsibly } from "@/components/trust/PlayResponsibly";
import { PaymentTrust } from "@/components/trust/PaymentTrust";
import { CART } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";
import { priceOrder, type DiscountTier } from "@/lib/discount";
import { DiscountRows } from "./Discount";
import { PointsRow, usePointsRedemption } from "./PointsToggle";

/**
 * Basket, Hermès-style (2026-12-25): a quiet step bar across the top, the basket itself
 * in one lifted card, and a right-hand column of small cards for totals and house notes.
 */
function Steps({ step }: { step: 1 | 2 | 3 }) {
  const items = ["Cart", "Checkout", "Confirmation"];
  return (
    <ol className="edge-steps" aria-label="Basket progress">
      {items.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        return (
          <li key={label} data-done={n < step ? "" : undefined} data-current={n === step ? "" : undefined}>
            <span className="edge-steps__dot" aria-hidden />
            <span className="edge-steps__label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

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

  return (
    <section className="edge-basket">
      <div className="edge-basket__inner">
        <Steps step={1} />

        <div className="edge-basket__grid">
          <div className="edge-basket__main edge-lift">
            {!ready ? null : empty ? (
              <div className="edge-basket__empty">
                <svg aria-hidden width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="miter"><path d="M4.5 8.75h15l-1.4 11.5H5.9z" /><path d="M8.75 8.75V7a3.25 3.25 0 0 1 6.5 0v1.75" /></svg>
                <p className="edge-basket__emptytitle">Your basket is empty</p>
                <Link href="/#prizes" className="edge-basket__emptycta">Continue shopping</Link>
                <p className="mt-6 max-w-[34ch] text-center text-[14px] leading-[1.5] text-taupe">{CART.emptyLead}</p>
                <TextLink href="/account/entries" className="mt-4">View your entries →</TextLink>
              </div>
            ) : (
              <>
                <div className="edge-basket__head">
                  <MetaLabel className="text-ink">Your basket</MetaLabel>
                  <MetaLabel>{tickets} {tickets === 1 ? "ticket" : "tickets"}</MetaLabel>
                </div>

                <ul className="edge-basket__lines">
                  {lines.map((r) => {
                    const qty = b.items[r.slug];
                    return (
                      <li key={r.slug} className="edge-bline">
                        <Link href={`/prizes/${r.prizeSlug}`} className="edge-bline__img" aria-label={r.prizeName}>
                          {r.photo ? <Image src={r.photo} alt="" fill sizes="(min-width: 900px) 140px, 96px" className="object-cover" /> : null}
                        </Link>
                        <div className="edge-bline__body">
                          <div className="edge-bline__top">
                            <MetaLabel>{r.number}</MetaLabel>
                            <button type="button" className="edge-bline__remove" onClick={() => basket.remove(r.slug)} aria-label={`Remove ${r.prizeName}`}>Remove</button>
                          </div>
                          <Link href={`/prizes/${r.prizeSlug}`} className="edge-bline__name">{r.prizeName}</Link>
                          <p className="edge-bline__meta">Worth {randShort(r.valueCents)} · {rand(r.priceCents)} a ticket</p>
                          <div className="edge-bline__foot">
                            <div className="edge-qty edge-bline__qty">
                              <button type="button" aria-label={`Remove one ${r.prizeName} ticket`} onClick={() => basket.setQty(r.slug, qty - 1)}>−</button>
                              <span key={qty} className="edge-tick tabular">{qty}</span>
                              <button type="button" aria-label={`Add one ${r.prizeName} ticket`} onClick={() => basket.add(r.slug, 1)}>+</button>
                            </div>
                            <p className="edge-bline__price tabular">{rand(qty * r.priceCents)}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="edge-basket__more">
                  <TextLink href="/#prizes">Add another prize →</TextLink>
                </div>
              </>
            )}
          </div>

          <aside className="edge-basket__side">
            {empty ? null : (
            <div className="edge-lift edge-basket__card">
              <MetaLabel className="text-ink">Order summary</MetaLabel>
              <div className="mt-4 flex items-baseline justify-between text-[15px]">
                <span className="text-taupe">{tickets} {tickets === 1 ? "ticket" : "tickets"} · {lines.length} {lines.length === 1 ? "prize" : "prizes"}</span>
              </div>
              <DiscountRows priced={priced} className="mt-2" />
              {member ? <PointsRow afterBulkCents={total} className="mt-2 border-t border-rule pt-2" showToPay /> : null}
              <div className="edge-basket__total">
                <span className="text-[15px] font-medium">Total</span>
                <span key={payable} className="edge-tick tabular edge-basket__figure">{rand(payable)}</span>
              </div>
              <div className="mt-5">
                <Button href={needsAccount ? "/join?next=/play" : "/play"} variant="signal" block>Proceed to play →</Button>
              </div>
              {needsAccount ? <p className="mt-3 text-[13px] leading-[18px] text-ink" data-gate-note>{CART.needAccount}</p> : null}
              <p className="mt-2 text-[13px] leading-[18px] text-taupe">{CART.next}</p>
            </div>
            )}

            <div className="edge-lift edge-basket__card">
              <MetaLabel className="text-ink">House notes</MetaLabel>
              <dl className="edge-basket__notes">
                <div><dt>Skill, not chance</dt><dd>Five independent experts mark the ball.</dd></div>
                <div><dt>Refunded in full</dt><dd>If a competition closes before your payment lands.</dd></div>
                <div><dt>18+ · South Africa</dt><dd>Play responsibly. Support is free.</dd></div>
              </dl>
            </div>

            <div className="edge-basket__card edge-basket__card--plain">
              <PaymentTrust />
              <PlayResponsibly className="mt-3" />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

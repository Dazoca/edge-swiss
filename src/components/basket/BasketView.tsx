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

  return (
    <section className="page border-b border-rule">
      <div className="grid-12 min-h-[520px] pt-6 pb-16">
        <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
          <MetaLabel className="text-ink">{"Your basket"}</MetaLabel>
          <MetaLabel>{ready ? `${tickets} ${tickets === 1 ? "ticket" : "tickets"}` : ""}</MetaLabel>
        </div>

        {!ready ? null : lines.length === 0 ? (
          <>
          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
            <h1 className="h-xl">
              {CART.emptyTitle} <span className="text-ink-faint">{CART.emptyTurn}</span>
            </h1>
            <p className="mt-8 max-w-[44ch] text-[17px] leading-[26px] text-ink-muted">{CART.emptyLead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Button href="/#prizes" variant="signal">See the prizes →</Button>
              <TextLink href="/account/entries">View your entries →</TextLink>
            </div>
          </div>
          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5">
          </div>
          </>
        ) : (
          <>
            <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
              <h1 className="display-l">
                {CART.title} <span className="accent">{CART.turn}</span>
              </h1>

              <ul className="mt-8 border-t border-rule md:mt-10">
                {lines.map((r) => {
                  const qty = b.items[r.slug];
                  return (
                    <li key={r.slug} className="grid grid-cols-[96px_minmax(0,1fr)] gap-x-4 border-b border-rule py-5 md:grid-cols-[120px_minmax(0,1fr)] md:gap-x-6 md:py-6">
                      <Link href={`/prizes/${r.prizeSlug}`} className="relative block aspect-[3/4] overflow-hidden rounded-[2px] bg-[#e2dbcb]" aria-label={r.prizeName}>
                        {r.photo ? <Image src={r.photo} alt="" fill sizes="120px" className="object-cover" /> : null}
                      </Link>
                      <div className="flex min-w-0 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <MetaLabel>{r.number}</MetaLabel>
                          <button type="button" className="-mr-1 -mt-1 inline-flex h-8 items-center rounded-full px-2 text-[13px] text-taupe transition-colors hover:text-ink" onClick={() => basket.remove(r.slug)} aria-label={`Remove ${r.prizeName}`}>Remove</button>
                        </div>
                        <Link href={`/prizes/${r.prizeSlug}`} className="mt-1 font-display text-[20px] font-medium leading-[1.15] tracking-[-0.02em] md:text-[26px]">{r.prizeName}</Link>
                        <p className="mt-1 text-[13px] leading-[18px] text-taupe">Worth {randShort(r.valueCents)} · {rand(r.priceCents)} a ticket</p>
                        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                          <div className="edge-qty flex items-center gap-1 rounded-full border border-ink/15 bg-bone px-1">
                            <button type="button" className="edge-press flex h-9 w-9 items-center justify-center rounded-full text-[18px] text-ink hover:bg-ink hover:text-bone" aria-label={`Remove one ${r.prizeName} ticket`} onClick={() => basket.setQty(r.slug, qty - 1)}>−</button>
                            <span key={qty} className="edge-tick tabular w-8 text-center text-[16px] font-medium">{qty}</span>
                            <button type="button" className="edge-press flex h-9 w-9 items-center justify-center rounded-full text-[18px] text-ink hover:bg-ink hover:text-bone" aria-label={`Add one ${r.prizeName} ticket`} onClick={() => basket.add(r.slug, 1)}>+</button>
                          </div>
                          <p className="tabular text-[17px] font-medium tracking-[-0.01em]">{rand(qty * r.priceCents)}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5">
                <TextLink href="/#prizes">Add another prize →</TextLink>
              </div>
            </div>

            <aside className="col-span-4 mt-10 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:mt-8 lg:self-start lg:sticky lg:top-28">
              <div className="edge-summary rounded-[2px] border border-rule bg-bone p-5 md:p-6">
                <MetaLabel className="text-ink">Order summary</MetaLabel>
                <div className="mt-4 flex items-baseline justify-between text-[15px]">
                  <span className="text-taupe">{tickets} {tickets === 1 ? "ticket" : "tickets"} · {lines.length} {lines.length === 1 ? "prize" : "prizes"}</span>
                </div>
                <DiscountRows priced={priced} className="mt-2" />
                {member ? <PointsRow afterBulkCents={total} className="mt-2 border-t border-rule pt-2" showToPay /> : null}
                <div className="mt-4 flex items-baseline justify-between border-t border-rule pt-4">
                  <span className="text-[15px] font-medium">Total</span>
                  <span key={payable} className="edge-tick tabular font-display text-[34px] font-medium leading-none tracking-[-0.03em]">{rand(payable)}</span>
                </div>
                <div className="mt-5">
                  <Button href={needsAccount ? "/join?next=/play" : "/play"} variant="signal" block>Proceed to play →</Button>
                </div>
                {needsAccount ? <p className="mt-3 text-[13px] leading-[18px] text-ink" data-gate-note>{CART.needAccount}</p> : null}
                <p className="mt-2 text-[13px] leading-[18px] text-taupe">{CART.next}</p>
              </div>
              <PaymentTrust className="mt-5" />
              <PlayResponsibly className="mt-3" />
            </aside>
          </>
        )}
      </div>
    </section>
  );
}

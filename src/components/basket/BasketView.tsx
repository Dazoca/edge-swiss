"use client";

import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button, TextLink } from "@/components/raster/Button";
import { Ticket } from "@/components/graphics/Ticket";
import { Crop } from "@/components/graphics/Crop";
import { PunchStrip } from "@/components/graphics/PunchStrip";
import { SearchFrame } from "@/components/graphics/SearchFrame";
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
              <Button href="/prizes" variant="signal">See the prizes →</Button>
              <TextLink href="/account/entries">View your entries →</TextLink>
            </div>
          </div>
          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5">
            <SearchFrame label="Basket empty" />
          </div>
          </>
        ) : (
          <>
            <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
              <h1 className="h-xl">
                {CART.title} <span className="text-ink-faint">{CART.turn}</span>
              </h1>

              <ul className="mt-10 border-t-2 border-ink">
                {lines.map((r) => {
                  const qty = b.items[r.slug];
                  return (
                    <li key={r.slug} className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 border-b border-rule py-5 md:grid-cols-[96px_minmax(0,1fr)_auto] md:items-center">
                      <Link
                        href={`/prizes/${r.prizeSlug}`}
                        className={`field-lilac relative flex aspect-[4/5] items-end overflow-hidden p-2`}
                        data-wipe={r.tone}
                        data-wipe-word={r.word}
                        aria-label={r.prizeName}
                      >
                        <span className="font-poster text-[20px] uppercase leading-[0.85] text-[color:var(--mark)] md:text-[26px]">{r.word}</span>
                        <Crop />
                      </Link>
                      <div className="min-w-0">
                        <MetaLabel>{r.number} · {randShort(r.valueCents)}</MetaLabel>
                        <p className="mt-1 font-display text-[24px] font-medium leading-[1.05] tracking-[-0.03em] md:text-[28px]">{r.prizeName}</p>
                        <p className="mt-1 text-[13px] leading-[18px] text-ink-muted">{rand(r.priceCents)} a ticket · one pick each</p>
                        <div className="mt-3"><PunchStrip total={qty} done={(b.picks[r.slug] ?? []).length} /></div>
                      </div>
                      <div className="col-span-2 flex items-center justify-between gap-6 md:col-span-1 md:justify-end">
                        <div className="flex items-center border border-ink">
                          <button type="button" className="edge-press h-10 w-10 text-[18px]" aria-label={`Remove one ${r.prizeName} ticket`} onClick={() => basket.setQty(r.slug, qty - 1)}>−</button>
                          <span key={qty} className="edge-tick tabular w-10 text-center font-display text-[20px] font-semibold">{qty}</span>
                          <button type="button" className="edge-press h-10 w-10 text-[18px]" aria-label={`Add one ${r.prizeName} ticket`} onClick={() => basket.add(r.slug, 1)}>+</button>
                        </div>
                        <p className="tabular w-[104px] text-right font-display text-[20px] font-medium tracking-[-0.02em]">{rand(qty * r.priceCents)}</p>
                        <button type="button" className="meta text-ink-muted underline underline-offset-4 hover:text-signal-ink" onClick={() => basket.remove(r.slug)}>Remove</button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6">
                <TextLink href="/prizes">Add another prize →</TextLink>
              </div>
            </div>

            <aside className="col-span-4 mt-12 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:mt-8 lg:self-start lg:sticky lg:top-28">
              <MetaLabel className="text-ink">Your ticket</MetaLabel>
              <Ticket
                className="mt-3"
                meta={`Admit ${tickets} ${tickets === 1 ? "pick" : "picks"} · ${lines.length} ${lines.length === 1 ? "prize" : "prizes"}`}
                value={<span key={payable} className="edge-tick inline-block">{rand(payable)}</span>}
                sideLabel="Tickets"
                sideValue={String(tickets)}
                punch={{ total: tickets, done: lines.reduce((n, r) => n + Math.min(b.items[r.slug], (b.picks[r.slug] ?? []).length), 0) }}
              />
              <DiscountRows priced={priced} className="mt-4" />
              {member ? <PointsRow afterBulkCents={total} className="mt-2 border-t border-rule pt-2" showToPay /> : null}
              <div className="mt-5">
                <Button href={needsAccount ? "/join?next=/play" : "/play"} variant="signal" block>Proceed to play →</Button>
                <PlayResponsibly className="mt-3" />
                <PaymentTrust className="mt-4" />
              </div>
              {needsAccount ? <p className="mt-3 text-[13px] font-medium leading-[18px] text-ink" data-gate-note>{CART.needAccount}</p> : null}
              <p className="mt-3 text-[13px] leading-[18px] text-ink-muted">{CART.next}</p>
            </aside>
          </>
        )}
      </div>
    </section>
  );
}

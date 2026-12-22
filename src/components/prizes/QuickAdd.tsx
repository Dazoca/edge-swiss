"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { basket, ticketCount, useBasket } from "@/lib/basket";
import { flyTicket } from "@/lib/fly";
import { activeTiers, pct, priceOrder, type DiscountTier } from "@/lib/discount";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";

const OPTIONS = [1, 3, 5, 10];
const MAX = 99;

/**
 * Quick-add popup for prize cards: a modal on desktop, a bottom sheet on mobile.
 * Prices shown here are display only; the server recomputes the bulk discount for the whole basket at checkout.
 */
export function QuickAddHost({ tiers = [] }: { tiers?: DiscountTier[] }) {
  const [row, setRow] = useState<PlayRow | null>(null);
  const [qty, setQty] = useState(5);
  const [added, setAdded] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const b = useBasket();
  const inBasket = ticketCount(b);

  const close = useCallback(() => {
    setRow(null);
    setAdded(null);
    const o = opener.current;
    opener.current = null;
    if (o && document.contains(o)) o.focus();
  }, []);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ row: PlayRow; opener: HTMLElement }>).detail;
      if (!d?.row) return;
      e.preventDefault();
      opener.current = d.opener ?? null;
      setRow(d.row);
      setQty(5);
      setAdded(null);
    };
    window.addEventListener("edge:quickadd", on);
    return () => window.removeEventListener("edge:quickadd", on);
  }, []);

  // Lock scroll, focus the panel, trap Tab, close on Esc.
  useEffect(() => {
    if (!row) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = Array.from(panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,[tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
      if (f.length === 0) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!panel.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.clearTimeout(t); document.removeEventListener("keydown", onKey); };
  }, [row, added, close]);

  if (!row) return null;
  const price = row.priceCents;
  const list = activeTiers(tiers);
  // Best value = the largest option that earns the top tier reachable among the options.
  const opt = OPTIONS.map((n) => ({ n, p: priceOrder(tiers, n, n * price) }));
  const bestPct = Math.max(0, ...opt.map((o) => o.p.tier?.percent ?? 0));
  const best = bestPct > 0 ? opt.find((o) => (o.p.tier?.percent ?? 0) === bestPct)?.n : undefined;
  const after = inBasket + qty;
  const basketPriced = priceOrder(tiers, after, 0);
  const next = basketPriced.next;
  const own = priceOrder(tiers, qty, qty * price);

  return (
    <div className="edge-qa" data-quick-add-dialog>
      <div className="edge-qa__overlay" onClick={close} aria-hidden="true" />
      <div ref={panel} className="edge-qa__panel" role="dialog" aria-modal="true" aria-labelledby="edge-qa-title">
        <button type="button" className="edge-qa__x" onClick={close} aria-label="Close">✕</button>
        <div className="flex items-center gap-3 pr-12">
          <div className={`edge-qa__thumb${row.photo ? "" : ` field-${row.tone}`}`}>
            {row.photo ? <Image src={row.photo} alt="" fill sizes="96px" /> : <span>{row.word}</span>}
          </div>
          <div className="min-w-0">
            <p className="meta text-ink-muted">{row.number} · {rand(price)} per ticket</p>
            <h2 id="edge-qa-title" className="mt-1 font-display text-[20px] font-medium leading-[1.1] tracking-[-0.02em]">{row.prizeName}</h2>
          </div>
        </div>

        {added === null ? (
          <>
            <div role="radiogroup" aria-label="How many tickets" className="mt-5 grid grid-cols-2 gap-2">
              {opt.map(({ n, p }, i) => {
                const on = qty === n;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    data-qty={n}
                    {...(i === 2 ? { "data-autofocus": true } : {})}
                    onClick={() => setQty(n)}
                    className={`edge-qa__opt${on ? " is-on" : ""}`}
                  >
                    {best === n ? <span className="edge-qa__best meta">Best value</span> : null}
                    <span className="block text-[15px] font-medium">{n} {n === 1 ? "ticket" : "tickets"}</span>
                    <span className="tabular mt-1 block text-[18px] font-semibold">{rand(p.totalCents)}</span>
                    <span className="meta mt-1 block opacity-75">
                      {p.tier ? <><s className="tabular">{rand(p.subtotalCents)}</s> · save {pct(p.tier.percent)}</> : "Full price"}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="meta text-ink-muted">Or choose</span>
              <div className="flex items-center border border-ink">
                <button type="button" className="edge-qa__step" aria-label="One fewer ticket" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <input
                  type="number" inputMode="numeric" min={1} max={MAX} value={qty} aria-label="Number of tickets"
                  onChange={(e) => setQty(Math.max(1, Math.min(MAX, Math.floor(Number(e.target.value) || 1))))}
                  className="tabular h-11 w-14 border-x border-ink bg-transparent text-center text-[16px]"
                />
                <button type="button" className="edge-qa__step" aria-label="One more ticket" disabled={qty >= MAX} onClick={() => setQty((q) => Math.min(MAX, q + 1))}>+</button>
              </div>
            </div>

            {list.length ? (
              <p className="mt-4 border border-dashed border-rule px-3 py-2 text-[13px] leading-[18px]" data-qa-basket-note>
                Discounts count across your whole basket. {inBasket > 0 ? <>You have {inBasket} {inBasket === 1 ? "ticket" : "tickets"} already; this makes {after}. </> : null}
                {basketPriced.tier ? <>That earns {pct(basketPriced.tier.percent)} off. </> : null}
                {next ? <>Add {next.need} more for {pct(next.tier.percent)} off.</> : <>You&apos;re on the top discount.</>}
              </p>
            ) : null}

            <button
              type="button"
              className="edge-qa__cta mt-4"
              data-qa-add
              onClick={(e) => {
                basket.add(row.slug, qty);
                flyTicket(e.currentTarget, qty);
                setAdded(qty);
              }}
            >
              Add {qty} {qty === 1 ? "ticket" : "tickets"} · {rand(own.totalCents)}
            </button>
          </>
        ) : (
          <div className="mt-5" role="status" data-qa-success>
            <p className="font-display text-[22px] font-medium leading-[1.15] tracking-[-0.02em]">
              ✓ {added} {added === 1 ? "ticket" : "tickets"} added
            </p>
            <p className="mt-1 text-[14px] text-ink-muted">Basket: {inBasket} {inBasket === 1 ? "ticket" : "tickets"}{priceOrder(tiers, inBasket, 0).tier ? ` · ${pct(priceOrder(tiers, inBasket, 0).tier!.percent)} bulk discount` : ""}</p>
            <div className="mt-4 grid gap-2">
              <Link href="/play" className="edge-qa__cta" data-autofocus>Place picks →</Link>
              <Link href="/cart" className="edge-qa__ghost">Go to basket</Link>
              <button type="button" className="edge-qa__ghost" onClick={close}>Keep browsing</button>
            </div>
          </div>
        )}

        <p className="mt-4 text-[12px] leading-[16px] text-ink-muted">
          18+ only. Play responsibly. Each ticket is one pick in a game of skill; prices are confirmed at checkout. Secure payment, no card details stored.
        </p>
      </div>
    </div>
  );
}

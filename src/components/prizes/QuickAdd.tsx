"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { basket, ticketCount, useBasket } from "@/lib/basket";
import { flyTicket, confetti } from "@/lib/fly";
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
  const overlay = useRef<HTMLDivElement>(null);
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

  // Mobile bottom sheet: swipe down to close (handle/hero anywhere; body only when scrolled to top).
  useEffect(() => {
    const el = panel.current;
    if (!row || !el) return;
    const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let y0 = 0, x0 = 0, dy = 0, armed = false, drag = false, zone = false;
    let samples: { y: number; t: number }[] = [];
    const set = (v: number, anim: boolean) => {
      el.style.transition = anim && !reduce() ? "transform 260ms cubic-bezier(.2,.8,.2,1)" : "none";
      el.style.transform = v ? `translateY(${v}px)` : "";
      const o = overlay.current;
      if (o) { o.style.transition = el.style.transition.replace("transform", "opacity"); o.style.opacity = String(Math.max(0, 1 - v / (el.offsetHeight || 1))); }
    };
    const start = (e: TouchEvent) => {
      if (window.matchMedia("(min-width: 640px)").matches || e.touches.length !== 1) { armed = false; return; }
      const t = e.target as HTMLElement;
      zone = !!t.closest(".edge-qa__handle, .edge-qa__hero");
      armed = zone || el.scrollTop <= 0;
      drag = false; dy = 0;
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX;
      samples = [{ y: y0, t: e.timeStamp }];
    };
    const move = (e: TouchEvent) => {
      if (!armed) return;
      const y = e.touches[0].clientY, d = y - y0;
      if (!drag) {
        if (Math.abs(e.touches[0].clientX - x0) > Math.abs(d) && Math.abs(d) > 6) { armed = false; return; }
        if (d < -6 && !zone) { armed = false; return; }
        if (d > 6 && (zone || el.scrollTop <= 0)) { drag = true; y0 = y; } else return;
      }
      e.preventDefault();
      const raw = y - y0;
      dy = raw >= 0 ? raw : -Math.sqrt(-raw) * 2;
      samples.push({ y, t: e.timeStamp }); if (samples.length > 6) samples.shift();
      set(dy, false);
    };
    const end = () => {
      if (!armed || !drag) { armed = false; return; }
      armed = drag = false;
      const a = samples[0], b = samples[samples.length - 1];
      const v = b && a && b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0;
      const h = el.offsetHeight || 1;
      if (dy > h * 0.3 || (v > 0.5 && dy > 0)) {
        if (reduce()) { close(); return; }
        set(h, true);
        window.setTimeout(close, 240);
      } else set(0, true);
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [row, close]);

  if (!row) return null;
  const price = row.priceCents;
  const list = activeTiers(tiers);
  const opt = OPTIONS.map((n) => ({ n, p: priceOrder(tiers, n, n * price) }));
  const bestPct = Math.max(0, ...opt.map((o) => o.p.tier?.percent ?? 0));
  const best = bestPct > 0 ? opt.find((o) => (o.p.tier?.percent ?? 0) === bestPct)?.n : undefined;
  const after = inBasket + qty;
  const basketPriced = priceOrder(tiers, after, 0);
  const next = basketPriced.next;
  const own = priceOrder(tiers, qty, qty * price);
  const top = list.length ? Math.max(...list.map((t) => t.minQty)) : 0;
  const fill = top ? Math.min(1, after / top) : 0;

  return (
    <div className="edge-qa" data-quick-add-dialog>
      <div ref={overlay} className="edge-qa__overlay" onClick={close} aria-hidden="true" />
      <div ref={panel} className="edge-qa__panel" role="dialog" aria-modal="true" aria-labelledby="edge-qa-title">
        <button type="button" className="edge-qa__handle" onClick={close} aria-label="Close" data-qa-handle><span aria-hidden="true" /></button>
        <div className={`edge-qa__hero${row.photo ? "" : ` field-${row.tone} cat-${row.category} cat-tile`}`}>
          {row.photo ? <Image src={row.photo} alt="" fill sizes="(min-width:640px) 520px, 100vw" /> : <span className="edge-qa__word" aria-hidden="true">{row.word}</span>}
          <span className="edge-qa__reg edge-qa__reg--tl" aria-hidden="true" />
          <span className="edge-qa__reg edge-qa__reg--br" aria-hidden="true" />
          <div className="edge-qa__chips">
            {row.live ? <span className="edge-qa__live meta"><i />Live</span> : null}
            <Countdown to={row.closesAt} />
          </div>
          <button type="button" className="edge-qa__x" onClick={close} aria-label="Close">✕</button>
        </div>
        <div className="edge-qa__head">
          <p className="meta text-ink-muted">{row.number} · {rand(price)} per ticket</p>
          <h2 id="edge-qa-title" className="edge-qa__title">{row.prizeName}</h2>
          {row.valueCents ? <p className="edge-qa__worth">Worth <b className="tabular">{rand(row.valueCents)}</b></p> : null}
        </div>

        {added === null ? (
          <>
            <div role="radiogroup" aria-label="How many tickets" className="edge-qa__opts">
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
                    className={`edge-qa__opt${on ? " is-on" : ""}${best === n ? " is-best" : ""}`}
                  >
                    {best === n ? <span className="edge-qa__best meta">Best value</span> : null}
                    {on ? <span className="edge-qa__check" aria-hidden="true">✓</span> : null}
                    <span className="edge-qa__n tabular">{n}</span>
                    <span className="meta block">{n === 1 ? "ticket" : "tickets"}</span>
                    <span className="tabular mt-2 block text-[17px] font-semibold">{rand(p.totalCents)}</span>
                    {p.tier ? (
                      <span className="mt-1 flex flex-wrap items-center gap-1">
                        <s className="tabular text-[12px] opacity-60">{rand(p.subtotalCents)}</s>
                        <span className="edge-qa__stamp meta">Save {pct(p.tier.percent)}</span>
                      </span>
                    ) : <span className="meta mt-1 block opacity-60">Full price</span>}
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
              <div className="edge-qa__prog" data-qa-basket-note>
                <p className="meta flex justify-between gap-2">
                  <span>{next ? <><b className="tabular">{after} of {next.tier.minQty}</b> tickets to {pct(next.tier.percent)} off</> : <>Top discount unlocked · {pct(basketPriced.tier?.percent ?? 0)} off</>}</span>
                  {inBasket > 0 ? <span className="text-ink-muted">incl. {inBasket} in basket</span> : null}
                </p>
                <div className="edge-qa__bar" role="progressbar" aria-valuemin={0} aria-valuemax={top} aria-valuenow={Math.min(after, top)} aria-label="Progress to bulk discount">
                  <span className="edge-qa__fill" style={{ transform: `scaleX(${fill})` }} />
                  {list.map((t) => (
                    <span key={t.minQty} className={`edge-qa__tick${after >= t.minQty ? " is-hit" : ""}`} style={{ left: `${(t.minQty / top) * 100}%` }}>
                      <em className="meta">{t.minQty}</em>
                    </span>
                  ))}
                </div>
                <p className="mt-5 text-[12px] leading-[16px] text-ink-muted">Discounts count across your whole basket.{basketPriced.tier ? <> This basket earns {pct(basketPriced.tier.percent)} off.</> : null}</p>
              </div>
            ) : null}

            <div className="edge-qa__dock">
              <button
                type="button"
                className="edge-qa__cta edge-qa__cta--big"
                data-qa-add
                onClick={(e) => {
                  basket.add(row.slug, qty);
                  flyTicket(e.currentTarget, qty);
                  confetti(e.currentTarget);
                  setAdded(qty);
                }}
              >
                Add {qty} {qty === 1 ? "ticket" : "tickets"} · <span key={own.totalCents} className="edge-qa__tickn tabular">{rand(own.totalCents)}</span>
              </button>
              {own.discountCents > 0 ? <p className="edge-qa__save meta">You save <b className="tabular">{rand(own.discountCents)}</b></p> : null}
            </div>
          </>
        ) : (
          <div className="edge-qa__done" role="status" data-qa-success>
            <span className="edge-qa__burst" aria-hidden="true"><i /><i /><i /><i /></span>
            <p className="font-display text-[26px] font-medium leading-[1.1] tracking-[-0.02em]">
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

        <p className="edge-qa__legal text-[12px] leading-[16px] text-ink-muted">
          18+ only. Play responsibly. Each ticket is one pick in a game of skill; prices are confirmed at checkout. Secure payment, no card details stored.
        </p>
      </div>
    </div>
  );
}

function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  const ms = new Date(to).getTime() - now;
  if (!Number.isFinite(ms)) return null;
  if (ms <= 0) return <span className="edge-qa__cd meta">Closed</span>;
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, sec = Math.floor(ms / 1e3) % 60;
  const p2 = (x: number) => String(x).padStart(2, "0");
  return <span className="edge-qa__cd meta tabular">Closes {d > 0 ? `${d}d ` : ""}{p2(h)}:{p2(m)}:{p2(sec)}</span>;
}

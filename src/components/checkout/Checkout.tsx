"use client";

import { Roll } from "@/components/motion/Roll";
import Link from "next/link";
import { useState } from "react";
import { SumRows } from "@/components/basket/BasketTicket";
import { PointsRow } from "@/components/basket/PointsToggle";
import { PickMap } from "@/components/game/PickMap";
import { PressTitle } from "@/components/motion/PressTitle";
import { PaymentTrust } from "@/components/trust/PaymentTrust";
import { PlayResponsibly } from "@/components/trust/PlayResponsibly";
import type { Pick } from "@/lib/basket";
import { CHECKOUT } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";
import type { Priced } from "@/lib/discount";
import { money } from "@/lib/utils";
import { longestWord, type World } from "@/lib/worlds";

export type CheckoutLine = { row: PlayRow; world: World; qty: number; picks: Pick[] };

/** Check your picks on the photo, choose how to pay, and pay once for everything. */
export function Checkout({ lines, priced, totalCents, left, busy, error, onPlay, onPay }: {
  lines: CheckoutLine[]; priced: Priced; totalCents: number; left: number; busy: boolean; error: string | null; onPlay: (slug: string) => void; onPay: () => void;
}) {
  const [method, setMethod] = useState(0), [agree, setAgree] = useState(false);
  const picksLeft = `${left} ${left === 1 ? "pick" : "picks"}`, off = !agree || busy || left > 0;
  const label = busy ? "Starting payment" : left ? `Place ${left} more ${left === 1 ? "pick" : "picks"} first` : agree ? `Pay ${money(totalCents)}` : "Tick the box to pay";
  const move = (e: React.KeyboardEvent) => {
    const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const i = (method + d + CHECKOUT.methods.length) % CHECKOUT.methods.length;
    setMethod(i);
    (e.currentTarget.children[i] as HTMLElement).focus();
  };
  return (
    <div className="co" id="stb-pay">
      <PressTitle lines={[{ text: "Check and pay" }]} />
      <div className="bk-grid">
        <div className="co-list">
          {lines.map(({ row, world, qty, picks }) => (
            <article key={row.slug} className="co-prize" data-world={world}>
              <div>
                <h2 style={{ ["--l" as string]: longestWord(row.prizeName) }}>{row.prizeName}</h2>
                <p className="tabular">{picks.length < qty ? `${picks.length} of ${qty} picks placed` : `${qty} ${qty === 1 ? "pick" : "picks"}`}, {money(qty * row.priceCents)}</p>
                <button type="button" onClick={() => onPlay(row.slug)}>{picks.length < qty ? "Place the rest" : "Change picks"}</button>
              </div>
              <PickMap image={row.image} width={row.imageWidth} height={row.imageHeight} picks={picks} />
            </article>
          ))}
        </div>
        <div className="bk-sum">
          <p>To pay</p>
          <b className="bk-total score"><Roll value={money(totalCents)} /></b>
          <SumRows priced={priced} />
          <PointsRow afterBulkCents={priced.totalCents} className="mt-2 border-t border-rule pt-2" />
          <h2 className="co-h" id="co-how">How do you want to pay?</h2>
          <div className="co-how" role="radiogroup" aria-labelledby="co-how" onKeyDown={move}>
            {CHECKOUT.methods.map((m, i) => <button key={m} type="button" role="radio" aria-checked={method === i} tabIndex={method === i ? 0 : -1} onClick={() => setMethod(i)}>{m}</button>)}
          </div>
          <label className="co-ok"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>I am 18 or older, I live in South Africa and I have read the <Link href="/terms" target="_blank">rules</Link>.</span></label>
          {error ? <p className="co-err" role="alert">{error}</p> : null}
          <button type="button" className="fb-btn bk-go" disabled={off} onClick={onPay}>{label}</button>
          <p className="mt-4">Your picks lock when you pay. After that they cannot be changed.</p>
          <PaymentTrust className="mt-8" />
          <PlayResponsibly className="mt-3" />
        </div>
        <div className="stick"><b className="tabular"><Roll value={money(totalCents)} /></b><button type="button" className="fb-btn" disabled={off} onClick={onPay}>{busy ? "Starting payment" : left ? `${picksLeft} left to place` : agree ? "Pay now" : "Tick the box to pay"}</button></div>
      </div>
    </div>
  );
}

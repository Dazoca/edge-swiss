"use client";

import { useEffect, useRef } from "react";
import { basket, useBasket, useHydrated } from "@/lib/basket";
import { added } from "@/components/basket/Deals";
import { flyTicket } from "@/lib/fly";
import type { PlayRow } from "@/lib/data/rows";
import { rand } from "@/lib/utils";

/** The button on a prize card. One tap adds a ticket; after that it is a − and + for how many. */
export function AddBar({ row, name }: { row: PlayRow; name: string }) {
  const b = useBasket(), ready = useHydrated(), n = ready ? b.items[row.slug] ?? 0 : 0;
  const box = useRef<HTMLDivElement>(null), focus = useRef<"" | "+" | "add">("");
  const price = rand(row.priceCents).replace(/\.00$/, "");
  useEffect(() => {
    if (!focus.current) return;
    box.current?.querySelector<HTMLElement>(`[data-k="${focus.current}"]`)?.focus({ preventScroll: true });
    focus.current = "";
  }, [n]);
  const add = (e: React.MouseEvent<HTMLButtonElement>) => { if (!n) focus.current = "+"; flyTicket(e.currentTarget); basket.add(row.slug); added(row.slug); };
  const less = () => { if (n === 1) focus.current = "add"; basket.setQty(row.slug, n - 1); };
  return (
    <div ref={box} className="kd-buy">
      {n ? (
        <div className="kd-step" role="group" aria-label={`${name} tickets`}>
          <button type="button" onClick={less} aria-label={`One ${name} ticket fewer`}>−</button>
          <div aria-hidden="true">{n <= 5 ? Array.from({ length: n }, (_, i) => <i key={i} />) : null}<b className="tabular">{n}</b></div>
          <button type="button" data-k="+" onClick={add} aria-label={`One ${name} ticket more`}>+</button>
        </div>
      ) : (
        <button type="button" className="kd-add" data-k="add" data-quick-add={row.slug} onClick={add} aria-label={`Add a ${name} ticket to your basket, ${price}`}>
          <span className="kd-lb">Add<span className="kd-more"> to basket</span></span><span className="tabular">{price}</span>
        </button>
      )}
      <span className="sr-only" role="status">{n ? `${n} ${n === 1 ? "ticket" : "tickets"} for ${name} in your basket` : ""}</span>
    </div>
  );
}

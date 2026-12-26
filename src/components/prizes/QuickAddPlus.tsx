"use client";

import type { PlayRow } from "@/lib/data/rows";
import { useBasket, useHydrated } from "@/lib/basket";
import { rand } from "@/lib/utils";

/** v2 tile "+" button: always visible, carries the ticket price, shows a tick once the prize is in the basket. */
export function QuickAddPlus({ row }: { row: PlayRow }) {
  const b = useBasket();
  const ready = useHydrated();
  const inBasket = ready && (b.items[row.slug] ?? 0) > 0;
  const price = rand(row.priceCents).replace(/\.00$/, "");
  const count = ready ? (b.items[row.slug] ?? 0) : 0;
  return (
    <button
      type="button"
      className={"edge-pc__plus" + (inBasket ? " is-added" : "")}
      aria-label={inBasket ? row.prizeName + " is in your basket. Add more tickets" : "Add " + row.prizeName + " ticket, " + price}
      data-quick-add={row.slug}
      data-added={inBasket ? "true" : undefined}
      aria-haspopup="dialog"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const ev = new CustomEvent("edge:quickadd", { detail: { row, opener: e.currentTarget }, cancelable: true });
        if (window.dispatchEvent(ev)) window.location.href = "/prizes/" + row.prizeSlug + "#play";
      }}
    >
      {inBasket ? (
        <>
          <span className="edge-pc__plus-tick" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M4 12.5l5.5 5.5L20 6.5" /></svg>
          </span>
          <span className="tabular edge-tick" key={count}>{count}</span>
        </>
      ) : (
        <>
          <span aria-hidden="true">+</span>
          <span className="tabular">{price}</span>
        </>
      )}
    </button>
  );
}

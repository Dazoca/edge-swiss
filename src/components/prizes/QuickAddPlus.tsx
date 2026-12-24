"use client";

import type { PlayRow } from "@/lib/data/rows";

/** v2 tile "+" button: opens the ticket picker sheet (falls back to the prize page). */
export function QuickAddPlus({ row }: { row: PlayRow }) {
  return (
    <button
      type="button"
      className="edge-pc__plus"
      aria-label={"Add ticket: " + row.prizeName}
      data-quick-add={row.slug}
      aria-haspopup="dialog"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const ev = new CustomEvent("edge:quickadd", { detail: { row, opener: e.currentTarget }, cancelable: true });
        if (window.dispatchEvent(ev)) window.location.href = "/prizes/" + row.prizeSlug + "#play";
      }}
    >
      +
    </button>
  );
}

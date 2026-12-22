"use client";

import type { PlayRow } from "@/lib/data/rows";

/** Opens the quick-add popup (rendered once per page by <QuickAddHost/>). Falls back to the prize page if no host is mounted. */
export function QuickAddButton({ row }: { row: PlayRow }) {
  return (
    <button
      type="button"
      className="edge-pc__cta meta"
      data-quick-add={row.slug}
      aria-haspopup="dialog"
      aria-label={"Add ticket: " + row.prizeName}
      onClick={(e) => {
        const ev = new CustomEvent("edge:quickadd", { detail: { row, opener: e.currentTarget }, cancelable: true });
        if (window.dispatchEvent(ev)) window.location.href = "/prizes/" + row.prizeSlug + "#play";
      }}
    >
      Add ticket
    </button>
  );
}

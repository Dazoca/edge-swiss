"use client";

import Link from "next/link";
import { basket, useBasket } from "@/lib/basket";
import { rand } from "@/lib/utils";
import { flyTicket } from "@/lib/fly";
import { Crop } from "@/components/graphics/Crop";
import type { PlayRow } from "@/lib/data/rows";

/** Solid colour prize card. Turns ink on hover. "+ Ticket" adds one ticket to the basket. */
export function PrizeCard({ row, ratio = "4 / 3" }: { row: PlayRow; ratio?: string }) {
  const held = useBasket().items[row.slug] ?? 0;
  const href = `/prizes/${row.prizeSlug}`;
  const size = Math.min(34, 120 / Math.max(3, row.word.length));
  const action =
    "edge-press inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap border border-current px-6 text-[13px] font-medium uppercase leading-4 tracking-[0.06em] transition-colors hover:bg-[var(--ink)] hover:text-[var(--paper)]";

  return (
    <article className={`edge-pcard field-${row.tone} flex min-w-0 flex-col gap-6 p-6`} data-sr>
      <div className="meta flex justify-between gap-4">
        <span>{row.number}</span>
        <span>{row.live ? row.kind : `${row.kind} · Opens soon`}</span>
      </div>
      <Link href={href} aria-label={`View ${row.prizeName}`} className="block" data-wipe={row.tone} data-wipe-word={row.word}>
        <div className={`edge-pcard__ph edge-reg${row.photo ? " has-photo" : ""}`} data-reg={`${row.number} · ${ratio.replace(" / ", ":")}`} style={{ aspectRatio: ratio }}>
          {row.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={row.photo} alt={row.prizeName} loading="lazy" className="edge-photo" />
          ) : null}
          <span style={{ fontSize: `${row.photo ? Math.min(size, 16) : size}cqw` }}>{row.word}</span>
          <Crop />
        </div>
      </Link>
      <h3 className="font-display text-[clamp(32px,3vw,44px)] font-medium leading-none tracking-[-0.03em]">
        <Link href={href} data-wipe={row.tone} data-wipe-word={row.word}>{row.prizeName}</Link>
      </h3>
      <div className="mt-auto flex items-center justify-between gap-4 border-t border-current pt-4">
        <span className="meta tabular">
          Ticket {rand(row.priceCents)}
          {row.live ? <> · <span key={held} className="edge-tick inline-block">{String(held).padStart(2, "0")}</span> in basket</> : null}
        </span>
        {row.live ? (
          <button type="button" onClick={(e) => {
            basket.add(row.slug, 1);
            flyTicket(e.currentTarget);
          }} aria-label={`Add one ticket for ${row.prizeName}`} className={action}>
            + Ticket
          </button>
        ) : (
          <Link href={href} className={action}>View →</Link>
        )}
      </div>
    </article>
  );
}

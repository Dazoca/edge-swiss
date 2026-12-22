import Link from "next/link";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";

const closesFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", timeZone: "Africa/Johannesburg" });

/** Compact photo-led prize card. Whole card links to the prize page; falls back to a small colour tile with the brand word. */
export function PrizeCard({ row }: { row: PlayRow; ratio?: string }) {
  const href = `/prizes/${row.prizeSlug}`;
  const size = Math.min(22, 90 / Math.max(3, row.word.length));
  return (
    <Link href={href} aria-label={`View ${row.prizeName}`} className="edge-pc group" data-sr>
      <div className={`edge-pc__img${row.photo ? "" : ` field-${row.tone}`}`}>
        {row.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={row.photo} alt={row.prizeName} loading="lazy" />
        ) : (
          <span className="edge-pc__word" style={{ fontSize: `${size}cqw` }}>{row.word}</span>
        )}
        <span className={`edge-pc__tag meta${row.live ? " is-live" : ""}`}>
          {row.live ? <>● Live</> : "Opens soon"}
        </span>
      </div>
      <div className="edge-pc__body">
        <div className="meta flex justify-between gap-3 text-ink-muted">
          <span>{row.number}</span>
          <span className="truncate">{row.kind}</span>
        </div>
        <h3 className="edge-pc__name">{row.prizeName}</h3>
        <div className="meta tabular mt-auto flex flex-col gap-0.5 border-t border-rule pt-2 text-[11px] sm:flex-row sm:justify-between sm:gap-3 sm:text-[inherit]">
          <span className="whitespace-nowrap text-ink">from {rand(row.priceCents)}</span>
          <span className="whitespace-nowrap text-ink-muted">closes {closesFmt.format(new Date(row.closesAt))}</span>
        </div>
      </div>
    </Link>
  );
}

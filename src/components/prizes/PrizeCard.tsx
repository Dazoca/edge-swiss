import Link from "next/link";
import Image from "next/image";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";
import { QuickAddButton } from "./QuickAddButton";

const closesFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", timeZone: "Africa/Johannesburg" });

/**
 * Large photo-first prize card. One shape everywhere: image on top, then the
 * value in small caps, the serif name, the price line, one deep-blue Add
 * ticket button and a View prize link.
 */
export function PrizeCard({ row, variant }: { row: PlayRow; ratio?: string; variant?: string }) {
  const href = `/prizes/${row.prizeSlug}`;
  const size = Math.min(22, 90 / Math.max(3, row.word.length));
  return (
    <article className="edge-pc group">
      <Link href={href} className="edge-pc__link">
        <div className={`edge-pc__img${row.photo ? "" : ` field-${row.tone}`}`}>
          {row.photo ? (
            <Image src={row.photo} alt={row.prizeName} fill sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 92vw" priority={false} />
          ) : (
            <span className="edge-pc__word" style={{ fontSize: `${size}cqw` }}>{row.word}</span>
          )}
        </div>
        <div className="edge-pc__body">
          <div className="meta flex justify-between gap-3 text-ink-muted">
            <span>{row.number}</span>
            <span className="truncate">{row.kind}</span>
          </div>
          {row.valueCents > 0 ? <p className="edge-pc__worth">Worth {rand(row.valueCents).replace(".00", "")}</p> : null}
          <h2 className="edge-pc__name">{row.prizeName}</h2>
          <div className="edge-pc__foot meta tabular mt-auto border-t border-rule pt-3">
            <span className="flex items-center gap-2 whitespace-nowrap text-ink">
              {row.live ? <span className="edge-pc__live"><i aria-hidden="true" />Live</span> : <span className="text-ink-muted">Opens soon</span>}
              <span>· from {rand(row.priceCents)}</span>
            </span>
            <span className="whitespace-nowrap text-ink-muted">closes {closesFmt.format(new Date(row.closesAt))}</span>
          </div>
        </div>
      </Link>
      <div className="edge-pc__actions">
        {row.live ? <QuickAddButton row={row} /> : null}
        <Link href={href} className="edge-pc__view meta" aria-label={"View prize: " + row.prizeName}>View prize →</Link>
      </div>
    </article>
  );
}

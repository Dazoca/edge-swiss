import Link from "next/link";
import Image from "next/image";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";
import { QuickAddButton } from "./QuickAddButton";

/** Luxe prize card: large image, serif name, value + from-price, one call to action. */
export function PrizeCard({ row, variant }: { row: PlayRow; ratio?: string; variant?: "feature" | "small" }) {
  const feature = variant === "feature";
  const href = `/prizes/${row.prizeSlug}`;
  return (
    <article className={`edge-pc group${feature ? " edge-pc--feature" : ""}${variant === "small" ? " edge-pc--small" : ""}`}>
      <Link href={href} aria-label={`View ${row.prizeName}`} className="edge-pc__link">
        <div className="edge-pc__img">
          {row.photo ? (
            <Image src={row.photo} alt={row.prizeName} fill sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw" priority={feature} />
          ) : (
            <span className="lux-noimg" aria-hidden="true">
              <small>{row.category || row.kind}</small>
              <span>{row.prizeName}</span>
            </span>
          )}
        </div>
        <div className="edge-pc__body">
          <h3 className="edge-pc__name">{row.prizeName}</h3>
          <p className="edge-pc__sub tabular">
            {row.valueCents > 0 ? <span>Worth {rand(row.valueCents).replace(".00", "")}</span> : null}
            <span>From <b>{rand(row.priceCents)}</b></span>
            {row.live ? null : <span>Opens soon</span>}
          </p>
        </div>
      </Link>
      <div className="edge-pc__btns is-single">
        {row.live ? <QuickAddButton row={row} /> : <Link href={href} className="edge-pc__cta">View prize</Link>}
      </div>
    </article>
  );
}

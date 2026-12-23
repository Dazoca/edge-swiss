import Link from "next/link";
import Image from "next/image";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";
import { QuickAddButton } from "./QuickAddButton";

/** Photo-led prize card. Body links to the prize page; below it "Add ticket" opens the quick-add popup and "View prize" opens the prize page. */
export function PrizeCard({ row, variant }: { row: PlayRow; ratio?: string; variant?: "feature" | "small" }) {
  const feature = variant === "feature";
  const href = `/prizes/${row.prizeSlug}`;
  const size = Math.min(22, 90 / Math.max(3, row.word.length));
  return (
    <article className={`edge-pc group${feature ? " edge-pc--feature" : ""}${variant === "small" ? " edge-pc--small" : ""}`}>
      <Link href={href} aria-label={`View ${row.prizeName}`} className="edge-pc__link">
        <div className={`edge-pc__img${row.photo ? "" : ` field-${row.tone}`}`}>
          {row.photo ? (
            <Image src={row.photo} alt={row.prizeName} fill sizes={feature ? "(min-width: 1024px) 48vw, 92vw" : "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"} priority={feature} />
          ) : (
            <span className="edge-pc__word" style={{ fontSize: `${size}cqw` }}>{row.word}</span>
          )}
          {row.live ? null : <span className="edge-pc__tag meta">Opens soon</span>}
        </div>
        <div className="edge-pc__body">
          <h3 className="edge-pc__name">{row.prizeName}</h3>
          <p className="edge-pc__price tabular">
            {row.valueCents > 0 ? <span className="text-ink-muted">Worth {rand(row.valueCents).replace(".00", "")}</span> : null}
            <span className="text-ink">from <strong>{rand(row.priceCents)}</strong></span>
          </p>
        </div>
      </Link>
      <div className="edge-pc__btns is-single">
        {row.live ? <QuickAddButton row={row} /> : <Link href={href} className="edge-pc__view meta" aria-label={"View prize: " + row.prizeName}>View prize</Link>}
      </div>
    </article>
  );
}

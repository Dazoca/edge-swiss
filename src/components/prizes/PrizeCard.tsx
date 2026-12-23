import Link from "next/link";
import Image from "next/image";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";
import { QuickAddButton } from "./QuickAddButton";

/** Photo-led prize card: the prize, its value, the ticket price and one action. */
export function PrizeCard({ row, variant }: { row: PlayRow; ratio?: string; variant?: "feature" | "small" }) {
  const feature = variant === "feature";
  const href = `/prizes/${row.prizeSlug}`;
  const size = Math.min(22, 90 / Math.max(3, row.word.length));
  return (
    <article className={`edge-pc group${feature ? " edge-pc--feature" : ""}${variant === "small" ? " edge-pc--small" : ""}`}>
      <Link href={href} className="edge-pc__link">
        <div className={`edge-pc__img${row.photo ? "" : ` field-${row.tone}`}`}>
          {row.photo ? (
            <Image src={row.photo} alt={row.prizeName} fill sizes={feature ? "(min-width: 1024px) 48vw, 92vw" : "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"} priority={feature} />
          ) : (
            <span className="edge-pc__word" style={{ fontSize: `${size}cqw` }}>{row.word}</span>
          )}
        </div>
        <div className="edge-pc__body">
          <h3 className="edge-pc__name">{row.prizeName}</h3>
          {row.valueCents > 0 ? <p className="edge-pc__worth">{rand(row.valueCents).replace(".00", "")}</p> : null}
          <div className="edge-pc__foot meta tabular mt-auto">
            <span className="whitespace-nowrap text-ink">from {rand(row.priceCents)}</span>
          </div>
        </div>
      </Link>
      <div className={`edge-pc__btns${row.live ? "" : " is-single"}`}>
        {row.live ? <QuickAddButton row={row} /> : <Link href={href} className="edge-pc__cta meta" aria-label={"View prize: " + row.prizeName}>View prize</Link>}
      </div>
    </article>
  );
}

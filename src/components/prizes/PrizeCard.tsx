import Link from "next/link";
import Image from "next/image";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";
import { QuickAddButton } from "./QuickAddButton";

const closesFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", timeZone: "Africa/Johannesburg" });

/** Photo-led prize card. Body links to the prize page; below it "Add ticket" opens the quick-add popup and "View prize" opens the prize page. */
export function PrizeCard({ row, variant }: { row: PlayRow; ratio?: string; variant?: "feature" | "small" }) {
  const feature = variant === "feature";
  const href = `/prizes/${row.prizeSlug}`;
  const size = Math.min(22, 90 / Math.max(3, row.word.length));
  return (
    <article className={`edge-pc tone-${row.tone} cat-${row.category} group${feature ? " edge-pc--feature" : ""}${variant === "small" ? " edge-pc--small" : ""}`}>
      <Link href={href} aria-label={`View ${row.prizeName}`} className="edge-pc__link">
        <div className={`edge-pc__img${row.photo ? "" : ` cat-tile`}`}>
          {row.photo ? (
            <Image src={row.photo} alt={row.prizeName} fill sizes={feature ? "(min-width: 1024px) 48vw, 92vw" : "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"} priority={feature} />
          ) : (
            <span className="edge-pc__word" style={{ fontSize: `${size}cqw` }}>{row.word}</span>
          )}
          {feature && row.live ? <span className="edge-sticker edge-sticker--lime edge-sticker--card" aria-hidden="true">Top prize</span> : null}
          <span className={`edge-pc__tag meta${row.live ? " is-live" : ""}`}>
            {row.live ? <>● Live</> : "Opens soon"}
          </span>
        </div>
        <div className="edge-pc__body">
          <div className="meta flex justify-between gap-3 text-ink-muted">
            <span>{row.number}</span>
            <span className="edge-catlabel truncate">{row.kind}</span>
          </div>
          <h3 className="edge-pc__name">{row.prizeName}</h3>
          {feature && row.valueCents > 0 ? <p className="edge-pc__worth">Worth {rand(row.valueCents).replace(".00", "")}</p> : null}
          <div className="edge-pc__foot meta tabular mt-auto border-t border-rule pt-2">
            <span className="whitespace-nowrap text-ink">from {rand(row.priceCents)}</span>
            <span className="whitespace-nowrap text-ink-muted">closes {closesFmt.format(new Date(row.closesAt))}</span>
          </div>
        </div>
      </Link>
      <div className={`edge-pc__btns${row.live ? "" : " is-single"}`}>
        {row.live ? <QuickAddButton row={row} /> : null}
        <Link href={href} className="edge-pc__view meta" aria-label={"View prize: " + row.prizeName}>View prize</Link>
      </div>
    </article>
  );
}

import Link from "next/link";
import Image from "next/image";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";
import { QuickAddButton } from "@/components/prizes/QuickAddButton";

const closesFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", timeZone: "Africa/Johannesburg" });

/**
 * Mana prize card: square-cornered 1px ink frame, photo-led, functional add-to-basket + view.
 * QuickAddButton keeps its existing quick-add popup behaviour (the host is mounted per page).
 */
export function ManaCard({ row }: { row: PlayRow }) {
  const href = `/prizes/${row.prizeSlug}`;
  return (
    <article className="man-card">
      <Link href={href} aria-label={`View ${row.prizeName}`} className="man-card__link">
        <div className="man-card__img">
          {row.photo ? (
            <Image src={row.photo} alt={row.prizeName} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw" />
          ) : (
            <span className="man-card__name" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {row.word}
            </span>
          )}
          <span className="man-card__tag" data-live={row.live ? "true" : "false"}>
            {row.live ? "● Live" : "Opens soon"}
          </span>
        </div>
        <div className="man-card__body">
          <div className="man-card__meta man-muted">
            <span>{row.number}</span>
            <span>{row.kind}</span>
          </div>
          <h3 className="man-card__name">{row.prizeName}</h3>
          <div className="man-card__foot">
            <span>from {rand(row.priceCents)}</span>
            <span className="man-muted">closes {closesFmt.format(new Date(row.closesAt))}</span>
          </div>
        </div>
      </Link>
      <div className={`man-card__btns${row.live ? "" : " is-single"}`}>
        {row.live ? (
          <span className="man-card__btn-host" style={{ display: "contents" }}>
            <QuickAddButton row={row} />
          </span>
        ) : null}
        <Link href={href} className="man-card__btn man-card__btn--ghost" aria-label={`View prize: ${row.prizeName}`}>
          View
        </Link>
      </div>
    </article>
  );
}

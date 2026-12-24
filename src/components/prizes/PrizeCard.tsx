import Link from "next/link";
import Image from "next/image";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";
import { QuickAddButton } from "./QuickAddButton";

const closesFmt = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", timeZone: "Africa/Johannesburg" });

/** Each photo is cropped to the same 4:3 card, so anchor the subject per category. */
const FOCAL: Record<string, string> = {
  car: "62% 55%",
  watch: "50% 48%",
  gold: "50% 52%",
  cash: "50% 50%",
  tech: "50% 50%",
  travel: "50% 55%",
  luxury: "50% 50%",
  art: "50% 50%",
};

/** Photo-led prize card. Body links to the prize page; below it "Add ticket" opens the quick-add popup and "View prize" opens the prize page. */
export function PrizeCard({ row, variant }: { row: PlayRow; ratio?: string; variant?: "feature" | "small" | "tile" }) {
  const feature = variant === "feature";
  const tile = variant === "tile";
  const href = `/prizes/${row.prizeSlug}`;
  const size = Math.min(22, 90 / Math.max(3, row.word.length));
  if (tile) {
    return (
      <Link href={href} aria-label={`View ${row.prizeName}`} className="edge-tile group block">
        <div className="edge-tile__img">
          {row.photo ? (
            <Image src={row.photo} alt={row.prizeName} fill sizes="(min-width: 768px) 25vw, 50vw" style={{ objectPosition: FOCAL[row.category] ?? "50% 50%" }} />
          ) : (
            <span className="edge-tile__word">{row.word}</span>
          )}
          <span className="edge-tile__tag">{row.live ? "Live" : "Opens soon"}</span>
        </div>
        <div className="edge-tile__body">
          <span className="edge-tile__name">{row.prizeName}</span>
          <span className="edge-tile__price">From {rand(row.priceCents)}</span>
        </div>
      </Link>
    );
  }
  return (
    <article className={`edge-pc group${feature ? " edge-pc--feature" : ""}${variant === "small" ? " edge-pc--small" : ""}`}>
      <Link href={href} aria-label={`View ${row.prizeName}`} className="edge-pc__link">
        <div className={`edge-pc__img${row.photo ? "" : ` field-${row.tone}`}`}>
          {row.photo ? (
            <Image
              src={row.photo}
              alt={row.prizeName}
              fill
              sizes={feature ? "(min-width: 1024px) 48vw, 92vw" : "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"}
              priority={feature}
              style={{ objectPosition: FOCAL[row.category] ?? "50% 50%" }}
            />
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
          {feature && row.valueCents > 0 ? <p className="edge-pc__worth">Worth {rand(row.valueCents).replace(".00", "")}</p> : null}
          <div className="edge-pc__foot meta tabular mt-auto border-t border-rule pt-2">
            <span className="whitespace-nowrap text-ink">from {rand(row.priceCents)}</span>
            <span className="whitespace-nowrap text-ink-muted">closes {closesFmt.format(new Date(row.closesAt))}</span>
          </div>
        </div>
      </Link>
      {row.live ? (
        <div className="edge-pc__btns">
          <QuickAddButton row={row} />
        </div>
      ) : null}
    </article>
  );
}

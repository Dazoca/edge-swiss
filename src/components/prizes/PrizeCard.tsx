import Link from "next/link";
import Image from "next/image";
import { rand } from "@/lib/utils";
import type { PlayRow } from "@/lib/data/rows";
import { QuickAddButton } from "./QuickAddButton";
import { QuickAddPlus } from "./QuickAddPlus";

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
export function PrizeCard({ row, variant, index }: { row: PlayRow; ratio?: string; variant?: "feature" | "small"; index?: number }) {
  const feature = variant === "feature";
  const href = `/prizes/${row.prizeSlug}`;
  const size = Math.min(22, 90 / Math.max(3, row.word.length));
  return (
    <article data-sr data-cat={row.category} className={`edge-pc group${feature ? " edge-pc--feature" : ""}${variant === "small" ? " edge-pc--small" : ""}`}>
      <Link href={href} aria-label={`View ${row.prizeName}`} className="edge-pc__link">
        <div className={`edge-pc__img${row.photo ? "" : ` field-${row.tone}`}`}>
          {row.photo ? (
            <>
              <Image
                src={row.photo}
                alt={row.prizeName}
                fill
                sizes={feature ? "(min-width: 1024px) 48vw, 92vw" : "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"}
                priority={feature}
                className="edge-pc__photo"
                style={{ objectPosition: FOCAL[row.category] ?? "50% 50%" }}
              />
              {row.photo2 ? (
                <Image
                  src={row.photo2}
                  alt=""
                  aria-hidden
                  fill
                  sizes={feature ? "(min-width: 1024px) 48vw, 92vw" : "(min-width: 1280px) 22vw, 32vw, (min-width: 640px) 45vw, 92vw"}
                  className="edge-pc__photo edge-pc__photo--alt"
                  style={{ objectPosition: FOCAL[row.category] ?? "50% 50%" }}
                />
              ) : null}
            </>
          ) : (
            <span className="edge-pc__word" style={{ fontSize: `${size}cqw` }}>{row.word}</span>
          )}
          {index ? <span className="edge-pc__no" aria-hidden>{String(index).padStart(2, "0")}</span> : null}
          {!row.live ? <span className="edge-pc__flag">Opens soon</span> : new Date(row.closesAt).getTime() - Date.now() < 48 * 3600e3 ? <span className="edge-pc__flag is-hot">Closing soon</span> : null}
          {row.live ? <QuickAddPlus row={row} /> : null}
        </div>
        <div className="edge-pc__body">
          <p className="edge-pc__kind"><span className="edge-pc__chip">{row.kind}</span></p>
          <h3 className="edge-pc__name">{row.prizeName}</h3>
          {row.valueCents > 0 ? <p className="edge-pc__worth">{rand(row.valueCents).replace(".00", "")}</p> : null}
          <p className="edge-pc__meta tabular">From {rand(row.priceCents).replace(".00", "")}</p>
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

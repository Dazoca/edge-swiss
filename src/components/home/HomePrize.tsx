import Image from "next/image";
import Link from "next/link";
import { QuickAddPlus } from "@/components/prizes/QuickAddPlus";
import type { PlayRow } from "@/lib/data/rows";
import { rand } from "@/lib/utils";

const FOCAL: Record<string, string> = { car: "62% 55%", gold: "50% 55%", tech: "50% 55%", travel: "50% 55%" };

/** The prizes that lead the home page, in this order. Any that are not live are filled from the list. */
const LEAD = ["vw-polo-gti", "gold-krugerrand-10oz", "rolex-submariner-date", "win-land-rover-defender-90", "apple-setup-pro", "gold-bar-100g", "louis-vuitton-wardrobe", "mini-cooper-s"];
/** Names too long for a phone card. The prize page has the full name. */
const SHORT: Record<string, string> = { "win-land-rover-defender-90": "Defender 90", "gold-krugerrand-10oz": "10 oz Krugerrand", "gold-bar-100g": "100 g Gold Bar", "louis-vuitton-wardrobe": "Louis Vuitton Wardrobe" };

export function homePrizes(rows: PlayRow[]): PlayRow[] {
  const live = rows.filter((r) => r.live);
  const lead = LEAD.flatMap((s) => live.find((r) => r.prizeSlug === s) ?? []);
  return [...lead, ...live.filter((r) => !lead.includes(r))].slice(0, LEAD.length);
}

/** A prize on the blue of the home page: photo, ticket price, name and value. */
export function HomePrize({ row, eager }: { row: PlayRow; eager?: boolean }) {
  return (
    <article className="fb-card">
      <Link href={`/prizes/${row.prizeSlug}`} aria-label={`View ${row.prizeName}`}>
        <div className="fb-ph">
          {row.photo ? (
            <Image src={row.photo} alt={row.prizeName} fill loading={eager ? "eager" : "lazy"} sizes="(min-width: 768px) 24vw, 46vw" style={{ objectPosition: FOCAL[row.category] ?? "50% 50%" }} />
          ) : (
            <span className="fb-word">{row.word}</span>
          )}
          <QuickAddPlus row={row} />
        </div>
        <h3>{SHORT[row.prizeSlug] ?? row.prizeName}</h3>
        {row.valueCents > 0 ? <p className="tabular">Worth {rand(row.valueCents).replace(".00", "")}</p> : null}
      </Link>
    </article>
  );
}

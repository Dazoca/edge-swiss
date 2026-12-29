import Link from "next/link";
import { QuickAddPlus } from "./QuickAddPlus";
import { PrizeArt } from "./PrizeArt";
import type { PlayRow } from "@/lib/data/rows";
import type { World } from "@/lib/worlds";
import { rand } from "@/lib/utils";

/** One prize: its colour, the prize itself, its name, what it is worth and the ticket price. */
export function PrizeTile({ row, world, lead, eager, name }: { row: PlayRow; world: World; lead?: boolean; eager?: boolean; name?: string }) {
  const shown = name ?? row.prizeName;
  return (
    <article className={`pz-tile${lead ? " pz-tile--lead" : ""}`} data-world={world} data-size={shown.length > 24 ? "s" : shown.length > 15 ? "m" : "l"}>
      <Link href={`/prizes/${row.prizeSlug}`} data-ball={world} aria-label={`${row.prizeName}, worth ${rand(row.valueCents).replace(".00", "")}`}>
        <div className="pz-art"><PrizeArt photo={row.photo} alt="" word={row.word} eager={eager} sizes={lead ? "(min-width: 900px) 48vw, 92vw" : "(min-width: 900px) 24vw, 46vw"} /></div>
        <div className="pz-txt">
          <h3>{shown}</h3>
          {row.valueCents > 0 ? <p>Worth <span className="tabular">{rand(row.valueCents).replace(".00", "")}</span></p> : null}
        </div>
      </Link>
      {row.live ? <QuickAddPlus row={row} /> : <span className="pz-soon">Opens soon</span>}
    </article>
  );
}

import Link from "next/link";
import { AddBar } from "./AddBar";
import { PrizeArt } from "./PrizeArt";
import { Dots } from "@/components/graphics/Dots";
import type { PlayRow } from "@/lib/data/rows";
import type { World } from "@/lib/worlds";
import { shortName } from "@/lib/home-prizes";
import { rand } from "@/lib/utils";

/** One prize: its colour, the prize itself, its name, what it is worth and a button to add a ticket. Sizes: lib/card-layout.ts. */
export function PrizeTile({ row, world, size, eager }: { row: PlayRow; world: World; size: string; eager?: boolean }) {
  const name = shortName(row), worth = rand(row.valueCents).replace(".00", ""), side = /wide|full/.test(size), large = /big|half|wide|full/.test(size);
  return (
    <article className={`kd ${size}`} data-world={world} data-dots="" data-long={name.length > 22 ? "" : undefined}>
      <Dots x={side ? 0.7 : 0.5} y={side ? 0.5 : 0.4} />
      <Link className="kd-go" href={`/prizes/${row.prizeSlug}`} data-ball={world} aria-label={`${row.prizeName}, worth ${worth}. See the prize`} />
      <div className="kd-art"><PrizeArt photo={row.photo} alt="" word={row.word} eager={eager} sizes={large ? "(min-width: 760px) 48vw, 92vw" : "(min-width: 760px) 24vw, 46vw"} /></div>
      <div className="kd-txt"><h3>{name}</h3>{row.valueCents > 0 ? <p>Worth <span className="tabular">{worth}</span></p> : null}</div>
      {row.live ? <AddBar row={row} name={name} /> : <span className="kd-soon">Opens soon</span>}
    </article>
  );
}

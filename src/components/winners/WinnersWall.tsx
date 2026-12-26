import Link from "next/link";
import Image from "next/image";
import { MetaLabel } from "@/components/raster/MetaLabel";

export type WallCard = {
  id: string;
  /** First name + last initial (or the ticket when there is no consented name). */
  name: string;
  town?: string;
  prize: string;
  /** Prize photo, or undefined for a type-only tile. */
  image?: string;
  competition: string;
  date: string;
  distancePx: number;
  /** Result page when the result is published; null for fixture archive rows. */
  href: string | null;
};

const month = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(iso));

const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(iso));

/**
 * The wall of winners: one card per past result, prize photo first, winner and distance
 * beneath. Replaces the archive table — a photograph of the prize is what makes a winner
 * feel real, and it matches how the rest of the site reads.
 */
export function WinnersWall({ cards }: { cards: WallCard[] }) {
  return (
    <section className="page edge-wall border-b border-rule">
      <div className="grid-12 py-16">
        <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
          <MetaLabel className="text-ink">All winners</MetaLabel>
          <MetaLabel>{cards.length} published</MetaLabel>
        </div>

        <ul className="col-span-4 mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:col-span-6 md:grid-cols-2 lg:col-span-12 lg:grid-cols-3">
          {cards.map((c, i) => {
            const body = (
              <>
                <span className={`edge-wall__img relative block overflow-hidden bg-paper-sunk ${c.image ? "" : "field-lilac"}`}>
                  {c.image ? (
                    <Image
                      src={c.image}
                      alt={`${c.prize} prize`}
                      fill
                      sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw"
                      className="edge-wall__photo object-cover"
                    />
                  ) : (
                    <span className="edge-wall__word absolute inset-x-0 bottom-0 p-4 font-display text-[30px] font-semibold leading-none tracking-[-0.04em] text-ink">
                      {c.prize.split(/[,\s]/)[0].toUpperCase()}
                    </span>
                  )}
                  <span className="edge-wall__px absolute bottom-3 right-3 tabular">{c.distancePx.toFixed(1)} px</span>
                </span>

                <span className="mt-4 block">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[19px] font-medium leading-tight tracking-[-0.02em] text-ink">{c.name}</span>
                    <span className="meta shrink-0 text-ink-muted">{c.competition}</span>
                  </span>
                  <span className="mt-1 block truncate text-[15px] leading-snug text-taupe">
                    {c.prize}
                    {c.town ? ` · ${c.town}` : ""}
                  </span>
                  <span className="meta mt-2 block text-ink-muted">{day(c.date)}</span>
                </span>
              </>
            );

            return (
              <li key={c.id} data-sr className="edge-wall__card">
                {c.href ? (
                  <Link href={c.href} className="edge-wall__link block" aria-label={`${c.name} won the ${c.prize}, ${c.distancePx.toFixed(1)} pixels from the ball`}>
                    {body}
                  </Link>
                ) : (
                  <div className="edge-wall__link block">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

import Link from "next/link";
import Image from "next/image";
import { MetaLabel } from "@/components/raster/MetaLabel";
import type { PastWinner } from "@/lib/mock/past-winners";

/** Home: light row of recent winners. Each card deep-links to the carousel on /winners.
 *  Uses a real prize photo when the catalogue has one, else a serif typographic plate (never a grey slab). */
export function WinnersStrip({ winners, photos = {} }: { winners: PastWinner[]; photos?: Record<string, string> }) {
  const list = winners.slice(0, 6);
  if (list.length === 0) return null;
  return (
    <section className="page grain" aria-label="Recent winners">
      <div className="premium-air">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <MetaLabel className="text-ink">{"Recent winners"}</MetaLabel>
          <Link href="/winners" className="meta text-ink underline-offset-4 hover:underline">See all winners →</Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {list.map((w) => {
            const img = w.prizeImage ?? (w.prizeSlug ? photos[w.prizeSlug] : undefined);
            return (
              <li key={w.id}>
                <Link
                  href={`/winners#${w.id}`}
                  className="edge-door group block aspect-square w-full"
                  aria-label={`${w.name} won ${w.prize}`}
                >
                  {img ? (
                    <Image src={img} alt={w.prize} fill sizes="(min-width:1024px) 16vw, 45vw" className="object-cover" />
                  ) : (
                    <span className="edge-door__plate" aria-hidden="true">{w.prizeWord}</span>
                  )}
                  <span className="edge-door__veil" aria-hidden="true" />
                  <span className="edge-door__diff" aria-hidden="true" />
                  <span className="edge-door__label">{w.name.toUpperCase()}</span>
                </Link>
                <p className="meta mt-3 text-ink-muted">Won {w.prize}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

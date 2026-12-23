import Link from "next/link";
import Image from "next/image";
import { MetaLabel } from "@/components/raster/MetaLabel";
import type { PastWinner } from "@/lib/mock/past-winners";

function initials(name: string) {
  return name.split(/\s+/).map((p) => p[0]).join("").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
}

/** Home: light row of recent winners. Each card deep-links to the carousel on /winners. */
export function WinnersStrip({ winners }: { winners: PastWinner[] }) {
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
          {list.map((w) => (
            <li key={w.id}>
              <Link
                href={`/winners#${w.id}`}
                className="edge-door group block aspect-square w-full"
                aria-label={`${w.name} won ${w.prize}`}
              >
                {w.photo ? (
                  <Image src={w.photo} alt={w.name} fill sizes="(min-width:1024px) 16vw, 45vw" className="object-cover" />
                ) : (
                  <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-paper-sunk" />
                )}
                <span className="edge-door__veil" aria-hidden="true" />
                <span className="edge-door__diff" aria-hidden="true" />
                <span className="edge-door__label">{w.name.toUpperCase()}</span>
              </Link>
              <p className="meta mt-3 text-ink-muted">Won {w.prize}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

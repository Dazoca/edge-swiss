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
    <section className="page border-b border-rule" aria-label="Recent winners">
      <div className="py-12 lg:py-16">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <MetaLabel className="text-ink">{"{01} Recent winners"}</MetaLabel>
          <Link href="/winners" className="meta text-ink underline-offset-4 hover:underline">See all winners →</Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {list.map((w) => (
            <li key={w.id}>
              <Link href={`/winners#${w.id}`} className="group flex h-full flex-col gap-3 border border-rule p-3 transition-colors hover:border-ink">
                <div className="relative aspect-square w-full overflow-hidden bg-ink/[0.04]">
                  {w.photo ? (
                    <Image src={w.photo} alt={w.name} fill sizes="(min-width:1024px) 16vw, 45vw" className="object-cover" />
                  ) : (
                    <span aria-hidden className="absolute inset-0 flex items-center justify-center font-display text-[32px] font-medium tracking-[-0.02em] text-ink-muted">{initials(w.name)}</span>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-display text-[16px] font-medium leading-tight tracking-[-0.01em] group-hover:text-cobalt">{w.name}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">Won {w.prize}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { ImageFrame } from "@/components/raster/ImageFrame";
import { Button, TextLink } from "@/components/raster/Button";
import { listCompetitions, getPrize } from "@/lib/data";
import { rand, randShort } from "@/lib/utils";

export const metadata = {
  title: "Prizes — Edge Swiss",
  description: "Every live and upcoming prize on Edge Swiss. Cars, cash alternatives and ticket prices.",
};

export default function PrizesPage() {
  const competitions = listCompetitions();

  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} The prize list"}</MetaLabel>
          <MetaLabel>{competitions.length} competitions</MetaLabel>
        </div>

        <h1 className="mt-8 max-w-[22ch] font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          Pick your prize.
          <span className="block text-ink-faint">Then pick the ball.</span>
        </h1>

        <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {competitions.map((c) => {
            const p = getPrize(c.prizeSlug)!;
            const live = c.status === "live";
            return (
              <article key={c.slug} className="border-t-2 border-ink pt-4">
                <div className="flex items-baseline justify-between">
                  <MetaLabel className="text-ink">{c.number}</MetaLabel>
                  <MetaLabel className={live ? "text-signal-ink" : undefined}>
                    {live ? "Live" : "Opens soon"}
                  </MetaLabel>
                </div>

                <div className="mt-4">
                  <ImageFrame
                    alt={`${p.brand} ${p.model}`}
                    ratio="4 / 5"
                    caption={`{02} ${p.brand} ${p.model} · ${randShort(p.rrpCents)}`}
                  />
                </div>

                <h2 className="mt-4 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em]">
                  {p.brand} {p.model}
                </h2>
                <p className="mt-1 text-[13px] text-ink-muted">
                  {randShort(p.cashAlternativeCents)} cash alternative
                </p>
                <p className="mt-3 max-w-[44ch] text-[15px] leading-6 text-ink-muted">
                  {p.description}
                </p>

                <dl className="mt-6 border-t border-rule">
                  <div className="flex justify-between border-b border-rule py-2">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
                      Ticket
                    </dt>
                    <dd className="text-[15px] tabular-nums">{rand(c.ticketPriceCents)}</dd>
                  </div>
                  <div className="flex justify-between border-b border-rule py-2">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
                      Limit
                    </dt>
                    <dd className="text-[15px] tabular-nums">{c.maxPaidTicketsPerPerson}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Button href={`/play/${c.slug}`} variant={live ? "signal" : "ghost"} size="sm">
                    {live ? "Play now →" : "Preview →"}
                  </Button>
                  <TextLink href={`/prizes/${p.slug}`}>Details →</TextLink>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-16 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
          All competitions are skill-based. The winner is the ticket whose pick is closest to the
          panel&apos;s marked ball position, measured in a straight line. See{" "}
          <Link href="/judging" className="underline hover:text-signal-ink">
            judging
          </Link>{" "}
          for the full process.
        </p>
      </main>
    </div>
  );
}

import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { PrizeField } from "@/components/motion/PrizeField";
import { Lines } from "@/components/motion/Lines";
import { prizeField } from "@/lib/brand";
import { Button, TextLink } from "@/components/raster/Button";
import { Footer } from "@/components/raster/Footer";
import { Ticker } from "@/components/raster/Ticker";
import { listCompetitions, getPrize } from "@/lib/data";
import { PRIZES } from "@/lib/copy";
import { rand, randShort } from "@/lib/utils";

export const metadata = {
  title: "Prizes — Edge Swiss",
  description:
    "Every live and upcoming prize on Edge Swiss. Cars, cash alternatives and ticket prices.",
};

export default function PrizesPage() {
  const competitions = listCompetitions();
  const live = competitions.find((c) => c.status === "live") ?? competitions[0];

  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />

      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-12">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{01} The prize list"}</MetaLabel>
            <MetaLabel>{competitions.length} live prizes</MetaLabel>
          </div>

          <Lines
            as="h1"
            className="h-hero col-span-4 mt-8 md:col-span-6 lg:col-span-9"
            lines={[{ text: PRIZES.title }, { text: PRIZES.turn, className: "text-signal" }]}
          />

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-3 lg:mt-8 lg:flex lg:items-end lg:justify-end">
            <div className="w-full max-w-[280px] border-t-2 border-ink pt-3">
              <MetaLabel className="text-ink">Live now</MetaLabel>
              <p className="mt-2 text-[15px] leading-6 text-ink-muted">
                {getPrize(live.prizeSlug)!.model} · {rand(live.ticketPriceCents)} a ticket
              </p>
              <div className="mt-4">
                <Button href={`/play/${live.slug}`} variant="signal" size="sm">
                  Play now →
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Ticker items={["From R20 a ticket", "Cars · Gold · Tech · Travel", "Five judges", "Closest pick wins", "Watches · Art · Cash · Luxury"]} />

      <section className="page">
        <div className="grid-12 gap-y-12 py-12">
          {competitions.map((c, i) => {
            const p = getPrize(c.prizeSlug)!;
            const isLive = c.status === "live";
            return (
              <article
                key={c.slug}
                className={`edge-card group col-span-4 border-t-2 border-ink pt-4 md:col-span-3 lg:col-span-4 ${i === 1 ? "lg:mt-16" : i === 2 ? "lg:mt-32" : ""}`}
                data-sr
              >
                <div className="flex items-baseline justify-between">
                  <MetaLabel className="text-ink">{c.number}</MetaLabel>
                  <MetaLabel className={isLive ? "text-signal-ink" : undefined}>
                    {isLive ? "● Live" : "Opens soon"}
                  </MetaLabel>
                </div>

                <Link href={`/prizes/${p.slug}`} className="mt-4 block">
                  <PrizeField
                    tone={prizeField(p.slug).tone}
                    word={prizeField(p.slug).word}
                    left={p.brand}
                    right={randShort(p.rrpCents)}
                    alt={`${p.brand} ${p.model}`}
                  />
                </Link>

                <h2 className="edge-card__title mt-5 font-display text-[32px] font-medium leading-none tracking-[-0.03em]">
                  {p.model}
                </h2>
                <p className="mt-1 text-[13px] leading-[18px] text-ink-muted">
                  {randShort(p.cashAlternativeCents)} cash alternative
                </p>

                <div className="mt-4 flex items-baseline gap-8 border-t border-rule pt-3">
                  <div>
                    <p className="meta text-ink-muted">Per ticket</p>
                    <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.02em]">
                      {rand(c.ticketPriceCents)}
                    </p>
                  </div>
                  <div>
                    <p className="meta text-ink-muted">Cash alternative</p>
                    <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.02em] text-ink-muted">
                      {randShort(p.cashAlternativeCents)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Button href={`/play/${c.slug}`} variant={isLive ? "signal" : "ghost"} size="sm">
                    {isLive ? "Play now →" : "Preview →"}
                  </Button>
                  <TextLink href={`/prizes/${p.slug}`}>Details →</TextLink>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="page border-t border-rule py-12">
        <div className="grid-12">
          <p className="col-span-4 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted md:col-span-6 lg:col-span-7">
            {PRIZES.contractNote} See{" "}
            <Link href="/judging" className="underline hover:text-signal-ink">
              judging
            </Link>{" "}
            for the full process.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}

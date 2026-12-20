import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Button, TextLink } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Countdown } from "@/components/raster/Countdown";
import { Ticker } from "@/components/raster/Ticker";
import { Footer } from "@/components/raster/Footer";
import { BuyBar } from "@/components/raster/BuyBar";
import { TrustBar } from "@/components/raster/TrustBar";
import { WinnerStrip } from "@/components/raster/WinnerStrip";
import { Lines } from "@/components/motion/Lines";
import { Measure } from "@/components/graphics/Measure";
import { StepIcon, type StepIconName } from "@/components/graphics/StepIcon";
import { PrizeField } from "@/components/motion/PrizeField";
import { listCompetitions, getPrize, liveCompetition } from "@/lib/data";
import { HOW_STEPS, HOME } from "@/lib/copy";
import { prizeField } from "@/lib/brand";
import { rand, randShort, num } from "@/lib/utils";
import { RECENT_RESULT } from "@/lib/data/store";

const SOLD_TARGET = 2000;

export default function Home() {
  const live = liveCompetition();
  const prize = getPrize(live.prizeSlug)!;
  const field = prizeField(prize.slug);
  const competitions = listCompetitions();
  const soldPct = Math.min(100, (live.ticketsSold / SOLD_TARGET) * 100);

  return (
    <div className="min-h-screen">
      <Masthead current="/" />
      <BuyBar href={`/play/${live.slug}`} priceCents={live.ticketPriceCents} closesAt={live.closesAt} />
      {/* {01} Hero */}
      <section className="page">
        <div className="grid-12 pt-6">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`{01} Live now · ${live.number}`}</MetaLabel>
            <MetaLabel className="text-signal-ink">● Spot the Ball</MetaLabel>
          </div>

          <div className="col-span-4 pt-8 md:col-span-6 lg:col-span-7 lg:pt-12">
            <Lines
              as="h1"
              className="h-hero"
              lines={[{ text: HOME.heroTitle }, { text: HOME.heroTurn, className: "text-signal" }]}
            />
            <p className="lead mt-8 max-w-[44ch] text-ink-muted" data-sr>
              {prize.brand} {prize.model}, or {randShort(prize.cashAlternativeCents)} in cash.
              A ticket costs R{live.ticketPriceCents / 100}. One pick per ticket.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6" data-sr>
              <Button href={`/play/${live.slug}`} variant="signal">
                Play {live.number} →
              </Button>
              <TextLink href="/how-it-works">How it works →</TextLink>
            </div>

            <dl className="mt-12 grid grid-cols-3 gap-4 border-t-2 border-ink pt-4">
              <div>
                <dt><MetaLabel>Prize value</MetaLabel></dt>
                <dd
                  className="tabular mt-2 font-display text-[clamp(21px,3.5vw,50px)] font-semibold leading-none tracking-[-0.05em]"
                  data-count={prize.rrpCents / 100}
                  data-prefix="R"
                >
                  {randShort(prize.rrpCents)}
                </dd>
              </div>
              <div>
                <dt><MetaLabel>Or cash</MetaLabel></dt>
                <dd
                  className="tabular mt-2 font-display text-[clamp(21px,3.5vw,50px)] font-semibold leading-none tracking-[-0.05em] text-cobalt"
                  data-count={prize.cashAlternativeCents / 100}
                  data-prefix="R"
                >
                  {randShort(prize.cashAlternativeCents)}
                </dd>
              </div>
              <div>
                <dt><MetaLabel>Ticket</MetaLabel></dt>
                <dd className="tabular mt-2 font-display text-[clamp(21px,3.5vw,50px)] font-semibold leading-none tracking-[-0.05em]">
                  R{live.ticketPriceCents / 100}
                </dd>
              </div>
            </dl>
          </div>

          <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-5 lg:mt-12">
            <Link href={`/prizes/${prize.slug}`} className="group block" data-sr>
              <PrizeField
                tone={field.tone}
                word={field.word}
                left={`${live.number} · ${prize.brand}`}
                right={randShort(prize.rrpCents)}
                alt={`${prize.brand} ${prize.model}, the live prize`}
                imageWidth={live.imageWidth}
                imageHeight={live.imageHeight}
              />
            </Link>
          </div>
        </div>
      </section>

      {/* {02} Closing band */}
      <section className="page field-ink mt-12 lg:mt-16">
        <div className="grid-12 items-end gap-y-8 py-10 lg:py-14">
          <div className="col-span-4 md:col-span-6 lg:col-span-7">
            <MetaLabel>{`{02} ${live.number} closes in`}</MetaLabel>
            <div className="mt-4">
              <Countdown to={live.closesAt} size="lg" tone="lime" />
            </div>
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-5">
            <div className="flex items-baseline justify-between">
              <MetaLabel className="text-ink">
                <span data-count={live.ticketsSold}>{num(live.ticketsSold)}</span> tickets sold
              </MetaLabel>
              <MetaLabel>RSA residents · 18+</MetaLabel>
            </div>
            <div className="mt-3 h-2 bg-paper-sunk" aria-hidden="true">
              <div className="h-2 bg-lime" style={{ width: `${soldPct}%` }} data-sr="bar" />
            </div>
            <div className="mt-6">
              <Button href={`/play/${live.slug}`} variant="lime" block>
                Play now · {rand(live.ticketPriceCents)} a ticket →
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Ticker
        items={[
          `${live.number} live`,
          "From R20 a ticket",
          "Cars · Gold · Tech · Travel",
          "Five expert judges",
          "Watches · Art · Cash · Luxury",
          "Overseen by an independent attorney",
        ]}
      />

      {/* {03} Prize list */}
      <section className="page">
        <div className="grid-12 py-16 lg:py-24">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`{03} ${HOME.prizeListLabel}`}</MetaLabel>
            <MetaLabel>{competitions.length} competitions</MetaLabel>
          </div>

          <Lines
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-9"
            lines={[{ text: HOME.prizeListTitle }, { text: HOME.prizeListTurn, faint: true }]}
          />

          <div className="col-span-4 mt-12 grid gap-x-6 gap-y-14 md:col-span-6 md:grid-cols-2 lg:col-span-12 lg:grid-cols-3">
            {competitions.map((c, i) => {
              const p = getPrize(c.prizeSlug)!;
              const f = prizeField(p.slug);
              const isLive = c.status === "live";
              return (
                <article
                  key={c.slug}
                  className={`edge-card group ${i === 1 ? "lg:mt-16" : i === 2 ? "lg:mt-32" : ""}`}
                  data-sr
                >
                  <div className="flex items-baseline justify-between border-t-2 border-ink pt-3">
                    <MetaLabel className="text-ink">{c.number}</MetaLabel>
                    <MetaLabel className={isLive ? "text-signal-ink" : undefined}>
                      {isLive ? "● Live" : "Opens soon"}
                    </MetaLabel>
                  </div>
                  <Link href={`/prizes/${p.slug}`} className="mt-3 block">
                    <PrizeField
                      tone={f.tone}
                      word={f.word}
                      left={p.brand}
                      right={randShort(p.rrpCents)}
                      alt={`${p.brand} ${p.model}`}
                    />
                  </Link>
                  <h3 className="edge-card__title mt-5 font-display text-[32px] font-medium leading-none tracking-[-0.03em]">
                    {p.model}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[18px] text-ink-muted">
                    {p.brand} · {randShort(p.cashAlternativeCents)} cash alternative
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-rule pt-4">
                    <p className="tabular font-display text-[28px] font-medium leading-none tracking-[-0.02em]">
                      {rand(c.ticketPriceCents)}
                      <span className="meta ml-2 text-ink-muted">a ticket</span>
                    </p>
                    <Button href={isLive ? `/play/${c.slug}` : `/prizes/${p.slug}`} variant={isLive ? "signal" : "ghost"} size="sm">
                      {isLive ? "Play now →" : "View prize →"}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <TrustBar />

      {/* Poster band */}
      <div className="edge-band" aria-hidden="true">
        <span data-drift="-0.32">
          Closest pick wins <b>·</b> Skill, not luck <b>·</b> Closest pick wins <b>·</b> Skill, not luck
        </span>
      </div>

      {/* {04} How it works */}
      <section className="page field-lilac">
        <div className="grid-12 py-16 lg:py-24">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`{04} ${HOME.howLabel}`}</MetaLabel>
            <MetaLabel>4 steps</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <Lines
                className="h-xl"
                lines={[{ text: HOME.howTitle }, { text: HOME.howTurn, faint: true }]}
              />
              <div className="mt-8" data-sr>
                <Button href="/how-it-works" variant="ink">
                  Read the full rules →
                </Button>
              </div>
            </div>
          </div>

          <ol className="col-span-4 mt-10 md:col-span-6 lg:col-span-6 lg:col-start-7 lg:mt-8">
            {HOW_STEPS.map((s, i) => (
              <li
                key={s.n}
                className="edge-step grid grid-cols-[auto_1fr] items-start gap-x-6 border-t border-rule py-8 lg:py-12"
                data-sr
              >
                <span className="edge-step__n tabular font-display text-[clamp(64px,9vw,128px)] font-semibold leading-[0.82] tracking-[-0.06em]">
                  {s.n}
                </span>
                <div className="pt-1">
                  <StepIcon name={(["browse", "ticket", "pick", "win"] as StepIconName[])[i]} className="mb-4" />
                  <h3 className="font-display text-[clamp(24px,2.6vw,36px)] font-medium leading-none tracking-[-0.03em]">
                    {s.title}
                  </h3>
                  <p className="mt-3 max-w-[40ch] text-[16px] leading-6 text-ink-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* {05} Last result */}
      <section className="page field-ink">
        <div className="grid-12 py-16 lg:py-24">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`{05} ${HOME.resultLabel}`}</MetaLabel>
            <MetaLabel>Published {RECENT_RESULT.published}</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
            <MetaLabel>Winning distance</MetaLabel>
            <p className="tabular mt-3 font-display text-[clamp(96px,22vw,340px)] font-semibold leading-[0.8] tracking-[-0.07em] text-lime">
              <span data-count={RECENT_RESULT.distancePx} data-decimals="1">
                {RECENT_RESULT.distancePx}
              </span>
              <span className="ml-2 text-[0.28em] tracking-[-0.03em] text-ink-muted">px</span>
            </p>
            <Measure distance={`${RECENT_RESULT.distancePx} px`} accent="lime" className="mt-10 max-w-[560px]" />
          </div>

          <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:mt-8 lg:self-end">
            <h2 className="font-display text-[clamp(28px,3vw,44px)] font-medium leading-none tracking-[-0.03em]" data-sr>
              {RECENT_RESULT.winner}
            </h2>
            <p className="meta mt-3 text-ink-muted">{RECENT_RESULT.competition}</p>
            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-rule pt-4" data-sr>
              {[
                ["Tickets judged", RECENT_RESULT.ticketsJudged],
                ["Players", RECENT_RESULT.players],
                ["Judges", RECENT_RESULT.judges],
              ].map(([label, value]) => (
                <div key={label as string}>
                  <dt><MetaLabel>{label}</MetaLabel></dt>
                  <dd className="tabular mt-2 font-display text-[28px] font-medium leading-none tracking-[-0.03em]" data-count={value}>
                    {num(value as number)}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8" data-sr>
              <Button href="/results" variant="lime">
                View the result →
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* {06} Closing call */}
      <section className="page field-cobalt">
        <div className="grid-12 items-end gap-y-10 py-16 lg:py-28">
          <div className="col-span-4 md:col-span-6 lg:col-span-8">
            <MetaLabel className="text-ink">{`{06} ${live.number} · ${prize.brand} ${prize.model}`}</MetaLabel>
            <Lines
              className="h-hero mt-6"
              lines={[{ text: "One pick." }, { text: `${rand(live.ticketPriceCents).replace(".00", "")}.`, faint: true }]}
            />
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-4" data-sr>
            <p className="lead max-w-[36ch] text-ink-muted">
              Mark where the ball was. Five judges decide. The closest pick takes the car.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Button href={`/play/${live.slug}`} variant="lime">
                Play {live.number} →
              </Button>
              <TextLink href="/join">Join free →</TextLink>
            </div>
          </div>
        </div>
      </section>

      <WinnerStrip />

      <Footer />
    </div>
  );
}

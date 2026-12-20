import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Button, TextLink } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Stat } from "@/components/raster/Stat";
import { Countdown } from "@/components/raster/Countdown";
import { ImageFrame } from "@/components/raster/ImageFrame";
import { Ticker } from "@/components/raster/Ticker";
import { Footer } from "@/components/raster/Footer";
import { BuyBar } from "@/components/raster/BuyBar";
import { listCompetitions, getPrize, liveCompetition } from "@/lib/data";
import { rand, randShort } from "@/lib/utils";
import { RECENT_RESULT } from "@/lib/data/store";

const STEPS = [
  { n: "01", title: "Choose the prize", body: "A car, and a cash alternative if you would rather take the money." },
  { n: "02", title: "Buy a ticket", body: "Each ticket is one pick. Up to 100 per person, per competition." },
  { n: "03", title: "Place your pick", body: "The ball is gone from the photo. Mark where you think its centre was." },
  { n: "04", title: "Wait for the judges", body: "Five experts mark the ball. Closest straight-line pick wins." },
];

export default function Home() {
  const live = liveCompetition();
  const prize = getPrize(live.prizeSlug)!;

  return (
    <div className="min-h-screen">
      <Masthead current="/" />
      <BuyBar href={`/play/${live.slug}`} priceCents={live.ticketPriceCents} closesAt={live.closesAt} />

      {/* {01} Hero */}
      <section className="page border-b border-rule">
        <div className="grid-12 pt-6">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`{01} Live now · ${live.number}`}</MetaLabel>
            <MetaLabel>Spot the Ball</MetaLabel>
          </div>

          <div className="col-span-4 pt-10 md:col-span-6 lg:col-span-7">
            <h1 className="h-xl">
              Find the ball.
              <span className="block text-ink-faint">Take the car.</span>
            </h1>
            <p className="lead mt-6 max-w-[48ch] text-ink-muted">
              {prize.brand} {prize.model} and {randShort(prize.cashAlternativeCents)} cash.
              A ticket costs R{live.ticketPriceCents / 100}. One pick per ticket.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Button href={`/play/${live.slug}`} variant="signal">
                Play {live.number} →
              </Button>
              <TextLink href="/how-it-works">How it works →</TextLink>
            </div>

            <div className="mt-10 flex items-end gap-8 border-t border-rule pt-5">
              <div>
                <MetaLabel>Prize value</MetaLabel>
                <p className="tabular mt-1 font-display text-[44px] font-semibold leading-none tracking-[-0.04em]">
                  {randShort(prize.rrpCents)}
                </p>
              </div>
              <div>
                <MetaLabel>Cash alternative</MetaLabel>
                <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-ink-muted">
                  {randShort(prize.cashAlternativeCents)}
                </p>
              </div>
              <div>
                <MetaLabel>Ticket</MetaLabel>
                <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.03em]">
                  R{live.ticketPriceCents / 100}
                </p>
              </div>
            </div>
          </div>

          <div className="col-span-4 md:col-span-6 lg:col-span-5 lg:pt-10">
            <ImageFrame
              alt={`${prize.brand} ${prize.model} — the live prize`}
              ratio="portrait"
              meta={{ left: "{02}", right: "4:5" }}
              caption={`${prize.brand} ${prize.model} · ${randShort(prize.rrpCents)}`}
            />
          </div>

          <div className="col-span-4 border-t-2 border-ink py-6 md:col-span-6 lg:col-span-12">
            <div className="flex flex-wrap items-end justify-between gap-8">
              <div>
                <MetaLabel>Closes in</MetaLabel>
                <div className="mt-3">
                  <Countdown to={live.closesAt} size="lg" />
                </div>
              </div>
              <div className="max-w-[420px]">
                <SpecTable
                  rows={[
                    { label: "Prize", value: `${prize.brand} ${prize.model}` },
                    { label: "Value", value: randShort(prize.rrpCents) },
                    { label: "Cash alternative", value: randShort(prize.cashAlternativeCents) },
                    { label: "Ticket", value: `R${live.ticketPriceCents / 100}` },
                  ]}
                />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <MetaLabel className="text-ink">
                {live.ticketsSold.toLocaleString("en-ZA")} tickets sold
              </MetaLabel>
              <div className="h-1 w-40 bg-rule" aria-hidden="true">
                <div
                  className="h-1 bg-signal"
                  style={{
                    width: `${Math.min(100, (live.ticketsSold / 2000) * 100)}%`,
                  }}
                />
              </div>
              <MetaLabel>{live.maxPaidTicketsPerPerson} ticket limit</MetaLabel>
              <MetaLabel>RSA residents, 18+</MetaLabel>
            </div>
          </div>
        </div>
      </section>

      <Ticker
        items={[
          `${live.number} live`,
          "R20 per ticket",
          "100 ticket limit",
          "Judged by five experts",
          "Overseen by an independent attorney",
        ]}
      />

      {/* {03} Prize list */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`{03} The prize list`}</MetaLabel>
            <MetaLabel>{listCompetitions().length} competitions</MetaLabel>
          </div>

          <h2 className="h-l col-span-4 mt-8 max-w-[16ch] md:col-span-6 lg:col-span-8">
            Every prize <span className="text-ink-faint">on the board</span>
          </h2>

          <div className="col-span-4 mt-10 grid gap-x-6 gap-y-10 md:col-span-6 md:grid-cols-2 lg:col-span-12 lg:grid-cols-3">
            {listCompetitions().map((c) => {
              const p = getPrize(c.prizeSlug)!;
              const isLive = c.status === "live";
              return (
                <article key={c.slug} className="group border-t-2 border-ink pt-4">
                  <div className="flex items-baseline justify-between">
                    <MetaLabel className="text-ink">{c.number}</MetaLabel>
                    <MetaLabel className={isLive ? "text-signal-ink" : undefined}>
                      {isLive ? "● Live" : "Opens Jan"}
                    </MetaLabel>
                  </div>
                  <Link href={`/prizes/${p.slug}`} className="mt-4 block">
                    <ImageFrame
                      alt={`${p.brand} ${p.model}`}
                      ratio="portrait"
                      meta={{ left: "{02}", right: "4:5" }}
                    />
                  </Link>
                  <h3 className="title mt-4">{p.brand} {p.model}</h3>
                  <p className="mt-1 text-[13px] leading-[18px] text-ink-muted">
                    {randShort(p.cashAlternativeCents)} cash alternative
                  </p>
                  <div className="mt-5 flex items-baseline justify-between border-t border-rule pt-3">
                    <div>
                      <MetaLabel>Ticket</MetaLabel>
                      <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.02em]">
                        {rand(c.ticketPriceCents)}
                      </p>
                    </div>
                    <div className="text-right">
                      <MetaLabel>Limit</MetaLabel>
                      <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.02em]">
                        {c.maxPaidTicketsPerPerson}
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
        </div>
      </section>

      {/* {04} How it works */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`{04} How it works`}</MetaLabel>
            <MetaLabel>4 steps</MetaLabel>
          </div>
          <h2 className="h-l col-span-4 mt-8 max-w-[14ch] md:col-span-6 lg:col-span-7">
            Four steps <span className="block text-ink-faint md:inline">to a car</span>
          </h2>
          <ol className="col-span-4 mt-10 grid gap-x-6 gap-y-8 md:col-span-6 md:grid-cols-2 lg:col-span-12 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n} className="border-t border-rule pt-4">
                <MetaLabel className="text-ink">{s.n}</MetaLabel>
                <h3 className="title mt-3 text-[24px]">{s.title}</h3>
                <p className="mt-2 max-w-[40ch] text-[15px] leading-6 text-ink-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* {05} Last result */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`{05} Last result`}</MetaLabel>
            <MetaLabel>Published {RECENT_RESULT.published}</MetaLabel>
          </div>
          <div className="col-span-4 mt-8 lg:col-span-7">
            <h2 className="h-l">
              {RECENT_RESULT.winner}
              <span className="block text-ink-faint">{RECENT_RESULT.distancePx} px away</span>
            </h2>
            <p className="body mt-5 max-w-[62ch] text-ink-muted">
              {RECENT_RESULT.competition}. {RECENT_RESULT.ticketsJudged.toLocaleString("en-ZA")} tickets
              judged, {RECENT_RESULT.players} players, {RECENT_RESULT.judges} judges. Tie-break:{" "}
              {RECENT_RESULT.tieBreak}.
            </p>
            <div className="mt-8">
              <Button href="/results" variant="ghost">
                View the result →
              </Button>
            </div>
          </div>
          <div className="col-span-4 mt-10 grid grid-cols-2 gap-6 lg:col-span-5 lg:mt-8">
            <Stat label="Winning distance" value={`${RECENT_RESULT.distancePx}px`} tone="signal" size="md" />
            <Stat label="Tickets judged" value={RECENT_RESULT.ticketsJudged.toLocaleString("en-ZA")} size="md" />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

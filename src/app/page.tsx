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
import { HeroPrize } from "@/components/raster/HeroPrize";
import { listCompetitions, getPrize, liveCompetition } from "@/lib/data";
import { randShort } from "@/lib/utils";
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
            <div className="mt-6 flex flex-wrap gap-6">
              <MetaLabel>{live.ticketsSold.toLocaleString("en-ZA")} tickets sold</MetaLabel>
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
                <article key={c.slug} className="border-t-2 border-ink pt-4">
                  <div className="flex items-baseline justify-between">
                    <MetaLabel className="text-ink">{c.number}</MetaLabel>
                    <MetaLabel className={isLive ? "text-signal-ink" : undefined}>
                      {isLive ? "Live" : "Opens Jan"}
                    </MetaLabel>
                  </div>
                  <h3 className="title mt-4">{p.brand} {p.model}</h3>
                  <p className="mt-1 text-[13px] leading-[18px] text-ink-muted">
                    {randShort(p.rrpCents)} · {randShort(p.cashAlternativeCents)} cash
                  </p>
                  <p className="mt-3 max-w-[42ch] text-[15px] leading-6 text-ink-muted">
                    {p.description}
                  </p>
                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-rule pt-3">
                    <MetaLabel>R{c.ticketPriceCents / 100} / ticket</MetaLabel>
                    <TextLink href={`/prizes/${p.slug}`}>View →</TextLink>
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

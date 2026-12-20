import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Button, TextLink } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Stat } from "@/components/raster/Stat";
import { Countdown } from "@/components/raster/Countdown";
import { ImageFrame } from "@/components/raster/ImageFrame";
import { Ticker } from "@/components/raster/Ticker";
import { listCompetitions, getPrize, liveCompetition } from "@/lib/data";
import { randShort, rand } from "@/lib/utils";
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
  const others = listCompetitions().filter((c) => c.slug !== live.slug);

  return (
    <div className="min-h-screen">
      <Masthead current="/" />

      <section className="border-b border-rule px-5 pt-10 pb-12 md:px-12">
        <div className="flex items-baseline justify-between">
          <MetaLabel className="text-ink">{`{01} Live now · ${live.number}`}</MetaLabel>
          <MetaLabel>Spot the Ball</MetaLabel>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h1 className="font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
              Find the ball.
              <span className="block text-ink-faint">Take the car.</span>
            </h1>
            <p className="mt-6 max-w-[48ch] text-[20px] leading-7 text-ink-muted">
              {prize.brand} {prize.model} and {randShort(prize.cashAlternativeCents)} cash.
              A ticket costs {rand(live.ticketPriceCents)}. One pick per ticket.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button href={`/play/${live.slug}`} variant="signal">
                Play {live.number} →
              </Button>
              <TextLink href="/how-it-works">How it works →</TextLink>
            </div>

            <div className="mt-10 border-t-2 border-ink pt-6">
              <MetaLabel>Closes in</MetaLabel>
              <div className="mt-3">
                <Countdown to={live.closesAt} size="lg" />
              </div>
              <div className="mt-6 flex flex-wrap gap-6">
                <MetaLabel>
                  {live.ticketsSold.toLocaleString("en-ZA")} tickets sold
                </MetaLabel>
                <MetaLabel>{live.maxPaidTicketsPerPerson} ticket limit</MetaLabel>
                <MetaLabel>RSA residents, 18+</MetaLabel>
              </div>
            </div>
          </div>

          <div className="relative">
            <ImageFrame
              alt={`${prize.brand} ${prize.model} — the live prize`}
              ratio="4 / 5"
              caption={`{02} ${prize.brand} ${prize.model} · Prize value ${randShort(prize.rrpCents)}`}
            />
            <div className="mt-4">
              <SpecTable
                rows={[
                  { label: "Prize", value: `${prize.brand} ${prize.model}` },
                  { label: "Value", value: randShort(prize.rrpCents) },
                  { label: "Cash alternative", value: randShort(prize.cashAlternativeCents) },
                  { label: "Ticket", value: rand(live.ticketPriceCents) },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <Ticker
        items={[
          `${live.number} live`,
          `${rand(live.ticketPriceCents)} per ticket`,
          `${live.maxPaidTicketsPerPerson} ticket limit`,
          "Judged by five experts",
          "Overseen by an independent attorney",
        ]}
      />

      <section id="prizes" className="border-b border-rule px-5 py-16 md:px-12">
        <div className="flex items-baseline justify-between">
          <MetaLabel className="text-ink">{`{03} The prize list`}</MetaLabel>
          <MetaLabel>{listCompetitions().length} competitions</MetaLabel>
        </div>
        <h2 className="mt-8 font-display text-[44px] font-medium leading-none tracking-[-0.03em] md:text-[72px]">
          Every prize on the board
        </h2>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {listCompetitions().map((c) => {
            const p = getPrize(c.prizeSlug)!;
            const isLive = c.status === "live";
            return (
              <article key={c.slug} className="border-t-2 border-ink pt-4">
                <div className="flex items-baseline justify-between">
                  <MetaLabel className="text-ink">{c.number}</MetaLabel>
                  <MetaLabel>{isLive ? "Live" : "Opens Jan"}</MetaLabel>
                </div>
                <h3 className="mt-4 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em]">
                  {p.brand} {p.model}
                </h3>
                <p className="mt-1 text-[13px] text-ink-muted">
                  {randShort(p.rrpCents)} · {randShort(p.cashAlternativeCents)} cash
                </p>
                <p className="mt-3 max-w-[42ch] text-[15px] leading-6 text-ink-muted">
                  {p.description}
                </p>
                <div className="mt-6 flex items-center gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
                    {rand(c.ticketPriceCents)} / ticket
                  </span>
                  <TextLink href={`/prizes/${p.slug}`}>View prize →</TextLink>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-b border-rule px-5 py-16 md:px-12">
        <div className="flex items-baseline justify-between">
          <MetaLabel className="text-ink">{`{04} How it works`}</MetaLabel>
          <MetaLabel>4 steps</MetaLabel>
        </div>
        <h2 className="mt-8 font-display text-[44px] font-medium leading-none tracking-[-0.03em] md:text-[72px]">
          Four steps <span className="text-ink-faint">to a car</span>
        </h2>

        <ol className="mt-10 grid gap-8 md:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="border-t border-rule pt-4">
              <MarkLabel>{s.n}</MarkLabel>
              <h3 className="mt-3 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em]">
                {s.title}
              </h3>
              <p className="mt-2 max-w-[40ch] text-[15px] leading-6 text-ink-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-b border-rule px-5 py-16 md:px-12">
        <div className="flex items-baseline justify-between">
          <MetaLabel className="text-ink">{`{05} Last result`}</MetaLabel>
          <MetaLabel>Published {RECENT_RESULT.published}</MetaLabel>
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em] md:text-[72px]">
              {RECENT_RESULT.winner}
              <span className="block text-ink-faint">{RECENT_RESULT.distancePx} px away</span>
            </h2>
            <p className="mt-5 max-w-[48ch] text-[16px] leading-6 text-ink-muted">
              {RECENT_RESULT.competition}. {RECENT_RESULT.ticketsJudged.toLocaleString("en-ZA")} tickets
              judged, {RECENT_RESULT.players} players, {RECENT_RESULT.judges} judges. Tie-break:{" "}
              {RECENT_RESULT.tieBreak}.
            </p>
            <div className="mt-8 flex gap-4">
              <Button href="/results" variant="ghost">
                View the result →
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <Stat label="Winning distance" value={`${RECENT_RESULT.distancePx}px`} tone="signal" size="md" />
            <Stat label="Tickets judged" value={RECENT_RESULT.ticketsJudged.toLocaleString("en-ZA")} size="md" />
          </div>
        </div>
      </section>

      <footer className="px-5 py-12 md:px-12">
        <div className="flex flex-wrap items-baseline justify-between gap-6">
          <span className="font-display text-[28px] font-semibold tracking-[-0.05em]">Edge Swiss</span>
          <div className="flex flex-wrap gap-6">
            <Link href="/how-it-works" className="text-[13px] uppercase tracking-[0.06em] text-ink-muted hover:text-signal-ink">
              How it works
            </Link>
            <Link href="/judging" className="text-[13px] uppercase tracking-[0.06em] text-ink-muted hover:text-signal-ink">
              Judging
            </Link>
            <Link href="/results" className="text-[13px] uppercase tracking-[0.06em] text-ink-muted hover:text-signal-ink">
              Results
            </Link>
            <Link href="/legal/privacy" className="text-[13px] uppercase tracking-[0.06em] text-ink-muted hover:text-signal-ink">
              Privacy
            </Link>
          </div>
        </div>
        <p className="mt-8 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
          Skill-based competitions for South African residents aged 18 and over. Information Officer:
          privacy@edge-swiss.co.za. Not affiliated with Volkswagen, Toyota or MINI.
        </p>
      </footer>
    </div>
  );
}

function MarkLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-muted">
      {children}
    </span>
  );
}

import { FreePlayStrip } from "@/components/game/FreePlayStrip";
import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Button, TextLink } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Countdown } from "@/components/raster/Countdown";
import { Ticker } from "@/components/raster/Ticker";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { TrustBar } from "@/components/raster/TrustBar";
import { Lines } from "@/components/motion/Lines";
import { Measure } from "@/components/graphics/Measure";
import { Pitch } from "@/components/graphics/Pitch";
import { HeroVideo } from "@/components/home/HeroVideo";
import { StepIcon, type StepIconName } from "@/components/graphics/StepIcon";
import { PrizeCard } from "@/components/prizes/PrizeCard";
import { HeroCrosshair } from "@/components/home/HeroCrosshair";
import { WinnersStrip } from "@/components/home/WinnersStrip";
import { PAST_WINNERS } from "@/lib/mock/past-winners";
import { playRows, discountTiers } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { catalogue } from "@/lib/data";
import { HOW_STEPS, HOME } from "@/lib/copy";
import { rand, randShort, num } from "@/lib/utils";
import { latestResult } from "@/lib/data/results";
import { JsonLd } from "@/components/seo/JsonLd";
import { graph, organizationLd, websiteLd, DEFAULT_DESCRIPTION } from "@/lib/seo";
import type { Metadata } from "next";

const HOME_TITLE = "Spot the Ball prize competitions in South Africa";
export const metadata: Metadata = {
  // The layout title template does not apply to the same segment, so the suffix is explicit here.
  title: `${HOME_TITLE} · Edge Swiss`,
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],  title: `${HOME_TITLE} · Edge Swiss`, description: DEFAULT_DESCRIPTION, url: "/", siteName: "Edge Swiss", locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image", title: `${HOME_TITLE} · Edge Swiss`, description: DEFAULT_DESCRIPTION },
};

export default async function Home() {
  const RECENT_RESULT = await latestResult();
  const [rows, tiers] = await Promise.all([playRows(), discountTiers()]);
  const { source, period: live } = await catalogue();
  if (!live || rows.length === 0) {
    return (
      <div className="min-h-screen" data-catalogue={source}>
        <Masthead current="/" />
        <OpensSoon />
        <Footer />
      </div>
    );
  }
  const closes = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" })
    .format(new Date(live.closesAt))
    .replace(",", " ·");

  const liveCount = rows.filter((r) => r.live).length;
  const minPrice = Math.min(...rows.map((r) => r.priceCents));
  const featured = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)].slice(0, 5);
  return (
    <div className="min-h-screen" data-catalogue={source}>
      <JsonLd data={graph(organizationLd(), websiteLd())} />
      <Masthead current="/" />
      {/* {01} Hero */}
      <HeroCrosshair className="page flex flex-col gap-8 pb-16 pt-8" imageWidth={live.imageWidth} imageHeight={live.imageHeight}>
        <div className="meta flex flex-wrap gap-x-6 gap-y-2 text-ink-muted">
          <span>{live.number}</span>
          <span className="edge-live">Live</span>
          <span>Closes {closes} SAST</span>
          <span className="ml-auto hidden md:inline">Move the cursor. Find the centre.</span>
        </div>
        <div data-xh={`${live.number} · Spot the Ball`}>
          <Lines
            as="h1"
            className="h-hero"
            lines={[{ text: HOME.heroTitle }, { text: HOME.heroTurn, className: "text-cobalt" }]}
          />
        </div>

        <div className="flex flex-wrap items-stretch gap-x-6 gap-y-12">
          <div className="flex min-w-0 flex-[5_1_360px] flex-col justify-between gap-8">
            <p className="lead max-w-[44ch]">{HOME.heroLead}</p>
            <p className="meta flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-rule pt-4 text-ink-muted" data-xh="Skill, not luck">
              <span className="text-ink">Skill, not luck</span>
              <span aria-hidden="true">·</span>
              <span>Closest pick wins</span>
              <span aria-hidden="true">·</span>
              <span>Five judges</span>
            </p>
            <div className="flex flex-col gap-3" data-xh={`Closes ${closes} SAST`}>
              <MetaLabel>{`— ${live.number} · all ${rows.length} prizes close in`}</MetaLabel>
              <Countdown to={live.closesAt} variant="rule" />
            </div>
            <div className="flex flex-wrap items-end gap-x-8 gap-y-4 self-start" data-xh={`From ${rand(minPrice)} a ticket · one pick`}>
              <span className="tabular flex items-baseline gap-2 font-display text-[clamp(30px,3.2vw,46px)] font-semibold leading-none tracking-[-0.04em]">
                {`From ${rand(minPrice).replace(".00", "")}`}
                <span className="font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-ink-muted">a ticket</span>
              </span>
              <Button href="#prizes" variant="ink">Choose your prize →</Button>
              <Link href="/prizes" className="border-b border-current py-[10px] font-medium transition-colors hover:text-cobalt">
                See all {rows.length} prizes ↗
              </Link>
            </div>
          </div>

          <figure className="m-0 min-w-0 flex-[7_1_420px]" data-xh={`${rows.length} prizes · ${liveCount} live`}>
            <Link href="/prizes" className="edge-hero-fig edge-hero-fig--video edge-reg field-ink" data-sr data-wipe="lilac" data-wipe-word="Prizes" aria-label={`Film of the prizes. See all ${rows.length} prizes`}>
              <HeroVideo src="/video/hero.mp4" poster="/video/hero-poster.jpg" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              <span className="meta absolute right-4 top-4 bg-[#f2f1ed] px-3 py-2 text-[#0a0a0a]">
                Prize or cash alternative
              </span>
            </Link>
            <figcaption className="meta flex justify-between gap-4 border-b border-rule py-3 text-ink-muted">
              <span>Cars · Gold · Watches · Travel · Tech · Cash</span>
              <span>{rows.length} prizes · {liveCount} live</span>
            </figcaption>
          </figure>
        </div>
      </HeroCrosshair>

      <Ticker
        tone="line"
        items={[
          `${liveCount} prizes live`,
          `From ${rand(minPrice).replace(".00", "")} a ticket`,
          "Cars · Gold · Tech · Travel",
          "Five expert judges",
          "Watches · Art · Cash · Luxury",
          "Overseen by an independent attorney",
        ]}
      />

      {/* Recent winners (mock data until real results are published) */}
      <WinnersStrip winners={PAST_WINNERS} />

      {/* {02} Prize list */}
      <section className="page" id="prizes">
        <div className="grid-12 py-16 lg:py-24">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`${HOME.prizeListLabel}`}</MetaLabel>
            <span className="flex items-center gap-4">
              <MetaLabel className="hidden sm:inline">{rows.length} prizes · {liveCount} live</MetaLabel>
              <Link href="/prizes" className="edge-seeall edge-seeall--sm" data-see-all-top>{`See all ${rows.length} →`}</Link>
            </span>
          </div>

          <Lines
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-9"
            lines={[{ text: HOME.prizeListTitle }, { text: HOME.prizeListTurn, faint: true }]}
          />

          <div className="edge-bento col-span-4 mt-12 md:col-span-6 lg:col-span-12" data-bento>
            {featured.map((r, i) => <PrizeCard key={r.slug} row={r} variant={i === 0 ? "feature" : "small"} />)}
          </div>

          <div className="col-span-4 mt-10 flex flex-col items-center gap-3 md:col-span-6 lg:col-span-12">
            <Link href="/prizes" className="edge-seeall" data-see-all>{`See all ${rows.length} prizes →`}</Link>
            <MetaLabel>Showing {featured.length} of {rows.length} prizes</MetaLabel>
          </div>
          <QuickAddHost tiers={tiers} />
        </div>
      </section>

      <TrustBar />

      <FreePlayStrip />

      {/* Poster band */}
      <div className="edge-band" aria-hidden="true">
        <span data-drift="-0.32">
          Closest pick wins <b>·</b> Skill, not luck <b>·</b> Closest pick wins <b>·</b> Skill, not luck
        </span>
      </div>

      {/* {03} How it works */}
      <section className="page field-lilac relative overflow-hidden">
        <Pitch className="pointer-events-none absolute -right-[40%] top-1/2 w-[170%] -translate-y-1/2 text-[color:var(--rule)] md:-right-[8%] md:w-[72%]" />
        <div className="grid-12 relative py-16 lg:py-24">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`${HOME.howLabel}`}</MetaLabel>
            <MetaLabel>4 steps</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5">
            <div className="lg:sticky lg:top-32">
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

      {/* {04} Last result */}
      <section className="page field-ink">
        <div className="grid-12 py-16 lg:py-24">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`${HOME.resultLabel}`}</MetaLabel>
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
              <Button href={RECENT_RESULT.href} variant="signal">
                View the result →
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* {05} Closing call */}
      <section className="page field-cobalt">
        <div className="grid-12 items-end gap-y-10 py-16 lg:py-28">
          <div className="col-span-4 md:col-span-6 lg:col-span-8">
            <MetaLabel className="text-ink">{`${liveCount} prizes live now`}</MetaLabel>
            <Lines
              className="h-hero mt-6"
              lines={[{ text: HOME.closeTitle }, { text: HOME.closeTurn, faint: true }]}
            />
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-4" data-sr>
            <p className="lead max-w-[36ch] text-ink-muted">
              {HOME.closeLead}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Button href="/prizes" variant="signal">See the prizes →</Button>
              <TextLink href="/join">Join free →</TextLink>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

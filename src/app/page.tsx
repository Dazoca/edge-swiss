import { ClosingBand } from "@/components/home/ClosingBand";
import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Button } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Countdown } from "@/components/raster/Countdown";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { Lines } from "@/components/motion/Lines";
import { Measure } from "@/components/graphics/Measure";
import { HeroVideo } from "@/components/home/HeroVideo";
import { StepIcon, type StepIconName } from "@/components/graphics/StepIcon";
import { PrizeCard } from "@/components/prizes/PrizeCard";
import { HeroCrosshair } from "@/components/home/HeroCrosshair";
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
      <Masthead current="/" over />
      {/* Film hero: the original design's headline, countdown and one action, laid over the film */}
      <section className="edge-film" aria-label="Current competition">
        <div className="edge-film__frame">
          <HeroVideo src="/video/hero.mp4" poster="/video/hero-poster.jpg" />
          <div className="edge-film__scrim" aria-hidden="true" />
          <div className="edge-film__body">
            <div className="edge-film__meta meta">
              <span>{live.number}</span>
              <span className="edge-live">Live</span>
              <span>Closes {closes} SAST</span>
            </div>
            <h1 className="edge-film__head">
              {HOME.heroTitle}
              <br />
              {HOME.heroTurn}
            </h1>
            <div>
              <MetaLabel className="edge-film__label">{live.number} · all {rows.length} prizes close in</MetaLabel>
              <div className="edge-film__rule">
                <Countdown to={live.closesAt} variant="rule" />
              </div>
            </div>
            <Link href="#prizes" className="edge-film__cta">{`Play from ${rand(minPrice)} →`}</Link>
          </div>
        </div>
      </section>

      <section className="page">
        <div className="grid-12 edge-sec">
          <p className="lead col-span-4 max-w-[46ch] md:col-span-6 lg:col-span-6">{HOME.heroLead}</p>
          <div className="col-span-4 md:col-span-6 lg:col-span-6 lg:justify-self-end lg:self-center">
            <Link href="/prizes" className="edge-seeall" data-see-all-top>{`See all ${rows.length} prizes →`}</Link>
          </div>
        </div>
      </section>

      {/* {02} Prize list */}
      <section className="page" id="prizes">
        <div className="grid-12 edge-sec">
          <div className="col-span-4 edge-eyebrow md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`${HOME.prizeListLabel}`}</MetaLabel>
            <MetaLabel>{liveCount} live</MetaLabel>
          </div>

          <Lines
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-9"
            lines={[{ text: HOME.prizeListTitle }, { text: HOME.prizeListTurn, faint: true }]}
          />

          <div className="edge-pgrid col-span-4 mt-12 md:col-span-6 lg:col-span-12" data-bento>
            {featured.slice(0, 4).map((r) => <PrizeCard key={r.slug} row={r} />)}
          </div>

          <div className="col-span-4 mt-10 flex flex-col items-center md:col-span-6 lg:col-span-12">
            <Link href="/prizes" className="edge-seeall" data-see-all>{`See all ${rows.length} prizes →`}</Link>
          </div>
          <QuickAddHost tiers={tiers} />
        </div>
      </section>

      <ClosingBand liveCount={liveCount} />

      {/* {03} How it works */}
      <section id="how" className="page field-lilac field-tint">
        <div className="grid-12 edge-sec">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`${HOME.howLabel}`}</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Lines
                className="h-xl"
                lines={[{ text: HOME.howTitle }, { text: HOME.howTurn, faint: true }]}
              />
              <div className="mt-8" data-sr>
                <Button href="/how-it-works" variant="ink">
                  How it works →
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
                <span className="edge-step__n tabular font-display text-[clamp(64px,9vw,128px)] font-normal leading-[0.82] tracking-[-0.04em]">
                  {s.n}
                </span>
                <div className="pt-1">
                  <StepIcon name={(["browse", "ticket", "pick", "win"] as StepIconName[])[i]} className="mb-4" />
                  <h3 className="font-display text-[clamp(24px,2.4vw,28px)] font-normal leading-[1.06] tracking-[-0.01em]">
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
        <div className="grid-12 edge-sec">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{`${HOME.resultLabel}`}</MetaLabel>
            <MetaLabel>Published {RECENT_RESULT.published}</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
            <MetaLabel>Winning distance</MetaLabel>
            <p className="tabular mt-3 font-display text-[clamp(96px,22vw,340px)] font-normal leading-[0.8] tracking-[-0.05em] text-lime">
              <span data-count={RECENT_RESULT.distancePx} data-decimals="1">
                {RECENT_RESULT.distancePx}
              </span>
              <span className="ml-2 text-[0.28em] tracking-[-0.03em] text-ink-muted">px</span>
            </p>
            <Measure distance={`${RECENT_RESULT.distancePx} px`} accent="lime" className="mt-10 max-w-[560px]" />
          </div>

          <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:mt-8 lg:self-end">
            <h2 className="font-display text-[clamp(28px,3vw,40px)] font-normal leading-[1.04] tracking-[-0.02em]" data-sr>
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
                  <dd className="tabular mt-2 font-display text-[28px] font-normal leading-none tracking-[-0.01em]" data-count={value}>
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

      <Footer />
    </div>
  );
}

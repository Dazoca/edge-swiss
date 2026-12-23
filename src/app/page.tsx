import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Button } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Countdown } from "@/components/raster/Countdown";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { Lines } from "@/components/motion/Lines";
import { Measure } from "@/components/graphics/Measure";
import { PrizeCard } from "@/components/prizes/PrizeCard";
import { HeroVideo } from "@/components/home/HeroVideo";
import { HeroStage } from "@/components/home/HeroStage";
import { playRows } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { discountTiers } from "@/lib/data/rows";
import { catalogue } from "@/lib/data";
import { HOW_STEPS, HOME } from "@/lib/copy";
import { rand, num } from "@/lib/utils";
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

  const liveCount = rows.filter((r) => r.live).length;
  const minPrice = Math.min(...rows.map((r) => r.priceCents));
  const featured = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)].slice(0, 5);
  return (
    <div className="min-h-screen" data-catalogue={source}>
      <JsonLd data={graph(organizationLd(), websiteLd())} />
      <Masthead current="/" />
      <main>
        {/* {01} Hero — full-bleed film. Headline, countdown, one button. Nothing else. */}
        <HeroStage id="hero">
          <div className="edge-hero-film">
            <HeroVideo src="/video/hero.mp4" poster={rows[0]?.photo ?? "/video/hero-poster.jpg"} />
          </div>
          <div className="page edge-hero-copy">
            <Lines
              as="h1"
              className="h-hero"
              lines={[{ text: HOME.heroTitle }, { text: HOME.heroTurn }]}
            />
            <div className="max-w-[560px]">
              <Countdown to={live.closesAt} variant="rule" />
            </div>
            <div>
              <Button href="#prizes" variant="ink">{`Play from ${rand(minPrice)} →`}</Button>
            </div>
          </div>
        </HeroStage>

        {/* {02} Prize list — directly under the film, no gap, no ticker. */}
        <section className="page premium-air" id="prizes">
          <div className="grid-12">
            <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
              <MetaLabel className="text-ink">{HOME.prizeListLabel}</MetaLabel>
              <Link href="/prizes" className="edge-seeall edge-seeall--sm" data-see-all-top>{`See all ${rows.length} →`}</Link>
            </div>

            <Lines
              className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-9"
              lines={[{ text: HOME.prizeListTitle }, { text: HOME.prizeListTurn, faint: true }]}
            />

            <div className="edge-bento col-span-4 mt-12 md:col-span-6 lg:col-span-12" data-bento>
              {featured.map((r, i) => <PrizeCard key={r.slug} row={r} variant={i === 0 ? "feature" : "small"} />)}
            </div>

            <div className="col-span-4 mt-10 flex flex-col items-center gap-3 md:col-span-6 lg:col-span-12">
              <Link href="/prizes" className="edge-seeall" data-see-all>{`See all ${rows.length} →`}</Link>
            </div>
            <QuickAddHost tiers={tiers} />
          </div>
        </section>

        {/* {03} How it works — four steps, short. */}
        <section className="page grain relative overflow-hidden">
          <div className="grid-12 premium-air relative">
            <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
              <MetaLabel className="text-ink">{HOME.howLabel}</MetaLabel>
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
                    Rules →
                  </Button>
                </div>
              </div>
            </div>

            <ol className="col-span-4 mt-10 md:col-span-6 lg:col-span-6 lg:col-start-7 lg:mt-8">
              {HOW_STEPS.map((s) => (
                <li
                  key={s.n}
                  className="edge-step grid grid-cols-[55px_1fr] items-start gap-x-6 border-t border-rule py-8 lg:py-10"
                  data-sr
                >
                  <span className="edge-step__n tabular font-display text-[18px] leading-[1.1]" style={{ letterSpacing: "0.022em" }}>
                    {s.n}
                  </span>
                  <div>
                    <h3 className="edge-reg-hed">{s.title}</h3>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* {04} Last result — the one full-bleed dark feature band */}
        <section className="page grain field-ink">
          <div className="grid-12 premium-air">
            <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
              <MetaLabel className="text-ink">{HOME.resultLabel}</MetaLabel>
              <MetaLabel>Published {RECENT_RESULT.published}</MetaLabel>
            </div>

            <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
              <MetaLabel>Winning distance</MetaLabel>
              <p className="tabular mt-3 font-display text-[clamp(96px,22vw,300px)] leading-[0.9] text-[#fffcf8]">
                <span data-count={RECENT_RESULT.distancePx} data-decimals="1">
                  {RECENT_RESULT.distancePx}
                </span>
                <span className="ml-2 text-[0.28em] text-ink-muted">px</span>
              </p>
              <Measure distance={`${RECENT_RESULT.distancePx} px`} accent="lime" className="mt-10 max-w-[560px]" />
            </div>

            <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:mt-8 lg:self-end">
              <h2 className="edge-reg-hed font-display font-medium leading-none tracking-[-0.03em]" data-sr>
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
                    <dd className="tabular mt-2 font-display text-[22px] font-medium leading-none tracking-[-0.02em]" data-count={value}>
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

        {/* {05} Closing call — the one full-bleed colour moment: deep blue, ivory serif. */}
        <section className="edge-close page">
          <div className="grid-12 items-end gap-y-10 pt-20 pb-24 lg:pt-28 lg:pb-32">
            <div className="col-span-4 md:col-span-6 lg:col-span-8">
              <MetaLabel className="text-ink">{`${liveCount} prizes live now`}</MetaLabel>
              <Lines
                className="h-xl mt-8"
                lines={[{ text: HOME.closeTitle }, { text: HOME.closeTurn, className: "text-ink-faint" }]}
              />
            </div>
            <div className="col-span-4 md:col-span-6 lg:col-span-4 lg:justify-self-end" data-sr>
              <Button href="/prizes" variant="signal">See prizes →</Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

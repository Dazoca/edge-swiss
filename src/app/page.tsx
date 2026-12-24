import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Button, TextLink } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Countdown } from "@/components/raster/Countdown";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { Lines } from "@/components/motion/Lines";
import { Pitch } from "@/components/graphics/Pitch";
import { HeroVideo } from "@/components/home/HeroVideo";
import { StepIcon, type StepIconName } from "@/components/graphics/StepIcon";
import { PrizeCard } from "@/components/prizes/PrizeCard";
import { HeroCrosshair } from "@/components/home/HeroCrosshair";
import { playRows, discountTiers } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { catalogue } from "@/lib/data";
import { HOW_STEPS, HOME } from "@/lib/copy";
import { rand, randShort } from "@/lib/utils";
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
  const featured = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)];
  return (
    <div className="min-h-screen" data-catalogue={source}>
      <JsonLd data={graph(organizationLd(), websiteLd())} />
      <Masthead current="/" />
      {/* {01} Hero */}
      <HeroCrosshair className="edge-snap page flex flex-col gap-8 pb-12 pt-6 md:pb-16 md:pt-8" imageWidth={live.imageWidth} imageHeight={live.imageHeight}>
        <div className="meta flex flex-wrap gap-x-6 gap-y-2 text-ink-muted">
          <span>{live.number}</span>
          <span className="edge-live">Live</span>
          <span>Closes {closes} SAST</span>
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
            <div className="flex flex-col gap-3" data-xh={`Closes ${closes} SAST`}>
              <MetaLabel>{`— ${live.number} · all ${rows.length} prizes close in`}</MetaLabel>
              <Countdown to={live.closesAt} variant="rule" size="lg" />
            </div>
            <div className="flex flex-wrap items-end gap-x-8 gap-y-4 self-start" data-xh={`From ${rand(minPrice)} a ticket · one pick`}>
              <span className="tabular flex items-baseline gap-2 font-display text-[clamp(30px,3.2vw,46px)] font-semibold leading-none tracking-[-0.04em]">
                {`From ${rand(minPrice).replace(".00", "")}`}
                <span className="font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-ink-muted">a ticket</span>
              </span>
              <Button href="#prizes" variant="ink">Choose your prize →</Button>
            </div>
          </div>

          <figure className="m-0 min-w-0 flex-[7_1_420px]" data-xh={`${rows.length} prizes · ${liveCount} live`}>
            <Link href="/prizes" className="edge-hero-fig edge-hero-fig--video edge-reg field-ink" data-sr data-wipe="lilac" data-wipe-word="Prizes" aria-label={`Film of the prizes. See all ${rows.length} prizes`}>
              <HeroVideo src="/video/hero.mp4" poster="/video/hero-poster.jpg" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
            </Link>
          </figure>
        </div>
      </HeroCrosshair>

      {/* {02} Prize list */}
      <section className="edge-snap page" id="prizes">
        <div className="grid-12 py-10 lg:py-24">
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

          <ul className="edge-prail col-span-4 mt-12 md:col-span-6 lg:col-span-12" aria-label="Prizes on offer">
            {featured.map((r) => (
              <li key={r.slug}>
                <PrizeCard row={r} />
              </li>
            ))}
          </ul>

          <div className="col-span-4 mt-8 flex flex-col items-center gap-3 md:col-span-6 lg:col-span-12">
            <Link href="/prizes" className="edge-seeall" data-see-all>{`See all ${rows.length} prizes →`}</Link>
          </div>
          <QuickAddHost tiers={tiers} />
        </div>
      </section>

      {/* {03} How it works */}
      <section className="edge-snap page field-lilac relative overflow-hidden">
        <Pitch className="pointer-events-none absolute -right-[40%] top-1/2 w-[170%] -translate-y-1/2 text-[color:var(--rule)] md:-right-[8%] md:w-[72%]" />
        <div className="grid-12 relative py-10 lg:py-24">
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

      {/* {05} Closing call */}
      <section className="edge-snap page field-cobalt">
        <div className="grid-12 items-end gap-y-10 py-12 lg:py-28">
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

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
  const lead = featured[0];
  const leadName = lead.prizeName;
  const leadValue = lead.valueCents;
  return (
    <div className="min-h-screen" data-catalogue={source}>
      <JsonLd data={graph(organizationLd(), websiteLd())} />
      <Masthead current="/" />
      {/* {01} Issue cover — mobile: video behind, headline and CTA over the dark lower third.
          Desktop: headline above, 16:9 video below full-bleed. */}
      <section className="edge-snap relative flex min-h-[calc(100svh-56px)] flex-col overflow-hidden md:min-h-0">
        <div className="md:hidden">
          <div className="absolute inset-0">
            <HeroVideo src="/video/hero.mp4" poster="/video/hero-poster.jpg" className="h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(23,22,20,.85) 0%, rgba(23,22,20,.15) 60%, transparent 100%)" }} />
          </div>
          <div className="relative mt-auto px-5 pb-6 pt-24">
            <p className="label" style={{ color: "rgba(243,240,232,.8)" }}>
              Issue {live.number.replace(/^N°/, "")} · <span style={{ color: "var(--persimmon)" }}>●</span> Live · Closes {closes}
            </p>
            <h1 className="display-xl mt-4" style={{ color: "var(--bone)" }}>
              Spot the ball.
              <br />
              Win the <span className="accent">prize.</span>
            </h1>
            <p className="mt-3 text-[14px] leading-[1.4]" style={{ color: "rgba(243,240,232,.8)" }}>
              {leadName} · Worth {rand(leadValue).replace(".00", "")} · From {rand(minPrice)}
            </p>
            <Link
              href="#prizes"
              className="mt-5 flex h-[52px] w-full items-center justify-center text-[16px] font-medium"
              style={{ background: "var(--bone)", color: "var(--ink)" }}
            >
              Choose a prize →
            </Link>
            <Link href="/practice" className="mt-4 block text-center text-[14px] underline underline-offset-4" style={{ color: "rgba(243,240,232,.85)" }}>
              or try a free practice pick →
            </Link>
          </div>
        </div>

        <div className="hidden md:block">
          <div className="page pb-12 pt-10">
            <p className="label flex flex-wrap gap-x-6">
              <span>{live.number}</span>
              <span>● Live</span>
              <span>Closes {closes}</span>
            </p>
            <h1 className="display-xl mt-6">
              Spot the ball.
              <br />
              Win the <span className="accent">prize.</span>
            </h1>
            <div className="mt-10 flex items-end justify-between gap-8">
              <p className="lead max-w-[44ch]">{HOME.heroLead}</p>
              <div className="flex items-center gap-8">
                <span className="tabular font-display text-[clamp(30px,3.2vw,46px)] font-semibold leading-none tracking-[-0.04em]">
                  {`From ${rand(minPrice).replace(".00", "")}`}
                  <span className="ml-2 font-mono text-[11px] font-normal uppercase tracking-[0.08em] text-ink-muted">a ticket</span>
                </span>
                <Button href="#prizes" variant="ink">Choose a prize →</Button>
              </div>
            </div>
          </div>
          <figure className="relative m-0 h-[82vh] w-full overflow-hidden field-ink">
            <HeroVideo src="/video/hero.mp4" poster="/video/hero-poster.jpg" className="h-full w-full object-cover" />
            <figcaption className="absolute bottom-8 left-12 text-[14px]" style={{ color: "var(--bone)" }}>
              {leadName} · Worth {rand(leadValue).replace(".00", "")} · From {rand(minPrice)}
            </figcaption>
          </figure>
        </div>
      </section>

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

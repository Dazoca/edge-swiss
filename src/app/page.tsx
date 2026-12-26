import Link from "next/link";
import { Suspense } from "react";
import { PrizeGrid, PrizeGridStatic } from "@/components/raster/PrizeGrid";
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
import { LastWinnerLine } from "@/components/home/LastWinnerLine";
import { HeroParallax } from "@/components/home/HeroParallax";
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
        <div className="flex flex-1 flex-col md:hidden">
          <div className="absolute inset-0">
            <HeroVideo src="/video/hero-mobile.mp4" poster="/video/hero-mobile-poster.jpg" className="h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(23,22,20,.92) 0%, rgba(23,22,20,.78) 38%, rgba(23,22,20,.35) 62%, rgba(23,22,20,.1) 100%)" }} />
          </div>
          <div className="relative mt-auto px-5 pt-24" style={{ paddingBottom: "calc(88px + env(safe-area-inset-bottom))" }}>
            <p className="label" style={{ color: "rgba(243,240,232,.8)" }}>
              Issue {live.number.replace(/^N°/, "")} · <span className="edge-live-dot" aria-hidden="true" /> <span className="edge-live-word">Live</span>
            </p>
            <h1 className="display-xl mt-4" style={{ color: "var(--bone)" }}>
              Spot the ball.
              <br />
              Win the <span className="accent" style={{ color: "var(--sage)" }}>prize</span>
              <span className="edge-h1-cash">or take the cash</span>
            </h1>
            <div className="mt-7 hero-countdown" data-hero-countdown>
              <Countdown to={live.closesAt} variant="blocks" />
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button href="/#prizes" variant="bone" size="md">Pick a prize →</Button>
            </div>
          </div>
        </div>

        <div className="hidden md:block">
          <div className="page pb-12 pt-10">
            <p className="label flex flex-wrap gap-x-6">
              <span>{live.number}</span>
              <span className="inline-flex items-center gap-2"><span className="edge-live-dot" aria-hidden="true" />Live</span>
              <span>Closes {closes}</span>
            </p>
            <h1 className="display-xl mt-6 edge-hero-title">
              Spot the ball.
              <br />
              Win the <span className="accent">prize</span>
              <span className="edge-h1-cash">or take the cash</span>
            </h1>

            {/* The countdown sits with the live label, not in a far corner: it is the
                urgency device and the reason to act now. */}
            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
              <div className="flex flex-col gap-5">
                <p className="lead max-w-[44ch]">{HOME.heroLead}</p>
                <div className="flex flex-wrap items-center gap-4">
                  <Button href="/#prizes" variant="signal" size="lg">Pick a prize →</Button>
                  <Button href="/how-it-works" variant="ghost" size="lg">How it works</Button>
                </div>
                {/* Someone is here with a hole in their afternoon. Show them what
                    they could win, right here, before they have to scroll. */}
                {lead.image ? (
                  <Link href={`/prizes/${lead.prizeSlug}`} className="edge-hero-prize group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={lead.photo ?? lead.image} alt={`${leadName} prize`} className="edge-hero-prize__img" />
                    <span className="edge-hero-prize__body">
                      <span className="edge-hero-prize__k">{lead.kind}</span>
                      <span className="edge-hero-prize__n">{leadName}</span>
                      <span className="edge-hero-prize__s">Worth {rand(lead.valueCents).replace(".00", "")} · tickets from {rand(lead.priceCents).replace(".00", "")}</span>
                    </span>
                    <span className="edge-hero-prize__go" aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </div>
              <div className="hero-countdown" data-hero-countdown>
                <Countdown to={live.closesAt} variant="blocks" />
              </div>
            </div>

            {/* Proof of life: a real winner, linking to the wall. */}
            <LastWinnerLine />
          </div>
          <HeroParallax />
          <figure className="edge-hero-figure relative m-0 h-[82vh] w-full overflow-hidden field-ink">
            <div className="edge-hero-figure__media">
              <HeroVideo src="/video/hero-desktop.mp4" poster="/video/hero-desktop-poster.jpg" className="h-full w-full object-cover" />
            </div>
            {/* The prize strip: the one sentence that has to land on this screen. */}
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-12 pb-8 pt-16" style={{ background: "linear-gradient(to top, rgba(20,20,20,.78), rgba(20,20,20,0))" }}>
              <span className="block">
                <span className="block text-[13px] uppercase tracking-[0.08em]" style={{ color: "rgba(243,240,232,.7)" }}>The prize on the cover</span>
                <span className="mt-2 block font-display text-[clamp(22px,2.4vw,34px)] font-medium leading-none tracking-[-0.02em]" style={{ color: "var(--bone)" }}>{leadName}</span>
                <span className="mt-2 block text-[15px]" style={{ color: "rgba(243,240,232,.8)" }}>Worth {rand(leadValue).replace(".00", "")}</span>
              </span>
              <span className="edge-price-pill shrink-0">From {rand(minPrice)}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* {02} Prize list */}
      <section className="edge-snap page" id="prizes">
        <div className="grid-12 py-10 lg:py-24">
          <div className="col-span-4 flex items-baseline justify-between md:col-span-6 lg:col-span-12">
            <p className="label text-ink">The prizes</p>
            <Link href="/#prizes" className="label underline decoration-1 underline-offset-4">All prizes ↓</Link>
          </div>

          <div className="col-span-4 mt-6 md:col-span-6 lg:col-span-12">
            <Suspense fallback={<PrizeGridStatic rows={featured} bare />}>
              <PrizeGrid rows={featured} bare />
            </Suspense>
          </div>
          <QuickAddHost tiers={tiers} />
        </div>
      </section>

      {/* {03} How it works */}
      <section className="page">
        <div className="grid-12 py-12 lg:py-24">
          <div className="col-span-4 md:col-span-6 lg:col-span-12">
            <p className="label text-ink">How it works</p>
          </div>

          <h2 className="display-l col-span-4 mt-4 md:col-span-6 lg:col-span-7">
            Four steps
            <br />
            <span className="accent">to a prize.</span>
          </h2>

          <ol className="col-span-4 mt-10 grid grid-cols-1 border-b border-rule md:col-span-6 md:mt-14 md:grid-cols-2 md:gap-x-8 lg:col-span-12 lg:grid-cols-4 lg:border-b-0">
            {HOW_STEPS.map((s) => (
              <li key={s.n} className="grid grid-cols-[52px_minmax(0,1fr)] border-t border-rule py-6 md:block md:pb-10 md:pt-6">
                <span className="tabular font-mono text-[13px] tracking-[0.06em] text-taupe">{s.n}</span>
                <div className="md:mt-10 lg:mt-16">
                  <h3 className="font-display text-[24px] font-medium leading-[1.1] tracking-[-0.02em] text-ink md:text-[28px]">{s.title}</h3>
                  <p className="mt-2 max-w-[36ch] text-[15px] leading-[1.55] text-taupe">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-12">
            <Link href="/how-it-works" className="text-[14px] underline decoration-1 underline-offset-4">
              Read the full rules →
            </Link>
          </div>
        </div>
      </section>

      {/* {05} Closing call */}
      <section className="page" style={{ background: "var(--green)" }}>
        <div className="grid-12 items-end gap-y-8 px-5 py-24 md:px-12 lg:py-40">
          <div className="col-span-4 md:col-span-6 lg:col-span-8">
            <p className="label" style={{ color: "var(--sage)" }}>{`${liveCount} prizes live now`}</p>
            <h2 className="display-l mt-4" style={{ color: "var(--bone)" }}>
              One ticket.
              <br />
              <span style={{ color: "var(--sage)" }}>One pick.</span>
            </h2>
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-4">
            <p className="text-[16px] leading-[1.55]" style={{ color: "rgba(243,240,232,.75)" }}>
              {HOME.closeLead}
            </p>
            <div className="mt-8">
              <Button href="/prizes" variant="bone">See the prizes →</Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

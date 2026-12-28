import Link from "next/link";
import { Suspense } from "react";
import { PrizeGrid, PrizeGridStatic } from "@/components/raster/PrizeGrid";
import { Masthead } from "@/components/raster/Masthead";
import { Button } from "@/components/raster/Button";
import { Countdown } from "@/components/raster/Countdown";
import { Footer } from "@/components/raster/Footer";
import { HeroVideo } from "@/components/home/HeroVideo";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { playRows, discountTiers } from "@/lib/data/rows";
import { catalogue } from "@/lib/data";
import { HOW_STEPS, HOME } from "@/lib/copy";

export const metadata = { title: "Dark home — preview", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/**
 * TEST VERSION: the home page on a dark grainy charcoal ground instead of bone, with
 * cobalt blue + white + light grey as the accents. Scoped to this route only — the live
 * home page is untouched (it still uses data-theme="paper" on <html>).
 */
export default async function DarkHomePreview() {
  const [rows, tiers] = await Promise.all([playRows(), discountTiers()]);
  const { period: live } = await catalogue();
  if (!live || rows.length === 0) return null;
  const liveCount = rows.filter((r) => r.live).length;
  const featured = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)];

  return (
    <div className="min-h-screen edge-dark-preview" data-theme="charcoal-test">
      <Masthead current="/" />

      {/* mobile hero: video behind, headline over the lower third */}
      <section className="relative flex min-h-[calc(100svh-56px)] flex-col overflow-hidden md:hidden">
        <div className="absolute inset-0">
          <HeroVideo src="/video/hero-mobile.mp4" poster="/video/hero-mobile-poster.jpg" className="h-full w-full object-cover" />
          <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(18,18,19,.94) 0%, rgba(18,18,19,.8) 38%, rgba(18,18,19,.35) 62%, rgba(18,18,19,.1) 100%)" }} />
        </div>
        <div className="relative mt-auto px-5 pt-24" style={{ paddingBottom: "calc(88px + env(safe-area-inset-bottom))" }}>
          <p className="label" style={{ color: "rgba(242,241,237,.8)" }}>
            Issue {live.number.replace(/^N°/, "")} · <span className="edge-live-dot" aria-hidden="true" /> <span className="edge-live-word">Live</span>
          </p>
          <h1 className="display-xl mt-4" style={{ color: "var(--ink)" }}>
            Spot the ball.
            <br />
            Win the <span style={{ color: "var(--cobalt)" }}>prize</span>
            <span className="edge-h1-cash">or take the cash</span>
          </h1>
          <div className="mt-7 hero-countdown" data-hero-countdown>
            <Countdown to={live.closesAt} variant="blocks" />
          </div>
        </div>
      </section>

      {/* desktop hero: headline above, film below */}
      <div className="hidden md:block">
        <div className="page pb-12 pt-10">
          <p className="label flex flex-wrap gap-x-6">
            <span>{live.number}</span>
            <span className="inline-flex items-center gap-2"><span className="edge-live-dot" aria-hidden="true" />Live</span>
          </p>
          <h1 className="display-xl mt-6 edge-hero-title lines-load">
            <span className="ln"><span>Spot the ball.</span></span>
            <span className="ln"><span>Win the <span style={{ color: "var(--cobalt)" }}>prize</span></span></span>
            <span className="ln"><span className="edge-h1-cash">or take the cash</span></span>
          </h1>
          <div className="edge-hero-foot mt-8">
            <div className="hero-countdown" data-hero-countdown>
              <Countdown to={live.closesAt} variant="blocks" />
            </div>
          </div>
        </div>
        <figure className="edge-hero-figure relative m-0 h-[82vh] w-full overflow-hidden field-ink">
          <div className="edge-hero-figure__media">
            <HeroVideo src="/video/hero-desktop.mp4" poster="/video/hero-desktop-poster.jpg" className="h-full w-full object-cover" />
          </div>
        </figure>
      </div>

      {/* prizes */}
      <section className="page" id="prizes">
        <div className="grid-12 py-10 lg:py-24">
          <div className="col-span-4 flex items-baseline justify-between md:col-span-6 lg:col-span-12">
            <p className="label">The prizes</p>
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

      {/* how it works */}
      <section className="page">
        <div className="grid-12 py-12 lg:py-24">
          <div className="col-span-4 md:col-span-6 lg:col-span-12">
            <p className="label">How it works</p>
          </div>
          <h2 className="display-l col-span-4 mt-4 md:col-span-6 lg:col-span-7">
            Four steps
            <br />
            <span style={{ color: "var(--cobalt)" }}>to a prize.</span>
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

      {/* closing call — cobalt field */}
      <section className="page" style={{ background: "var(--cobalt)" }}>
        <div className="grid-12 items-end gap-y-8 px-5 py-24 md:px-12 lg:py-40">
          <div className="col-span-4 md:col-span-6 lg:col-span-8">
            <p className="label" style={{ color: "rgba(242,241,237,.75)" }}>{`${liveCount} prizes live now`}</p>
            <h2 className="display-l mt-4" style={{ color: "var(--ink)" }}>
              One ticket.
              <br />
              <span style={{ color: "rgba(242,241,237,.7)" }}>One pick.</span>
            </h2>
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-4">
            <p className="text-[16px] leading-[1.55]" style={{ color: "rgba(242,241,237,.8)" }}>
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

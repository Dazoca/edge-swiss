import Link from "next/link";
import Image from "next/image";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { PrizeCard } from "@/components/prizes/PrizeCard";
import { playRows, discountTiers } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { catalogue } from "@/lib/data";
import { HOW_STEPS, HOME } from "@/lib/copy";
import { rand, num } from "@/lib/utils";
import { latestResult } from "@/lib/data/results";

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
  const closes = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" })
    .format(new Date(live.closesAt))
    .replace(",", " at");

  const minPrice = Math.min(...rows.map((r) => r.priceCents));
  const ordered = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)];
  const hero = ordered.find((r) => r.photo) ?? ordered[0];
  const featured = ordered.filter((r) => r.slug !== hero.slug).slice(0, 3);
  return (
    <div className="min-h-screen" data-catalogue={source}>
      <Masthead current="/" />

      {/* Hero: one prize, one line, one action */}
      <section className="page lux-hero">
        <div className="lux-fade flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-16">
          <div>
            <p className="lux-eyebrow"><span className="edge-live">Live now</span></p>
            <h1 className="h-hero mt-6">{HOME.heroTitle}<br /><em className="not-italic text-ink-faint">{HOME.heroTurn}</em></h1>
          </div>
          <div className="max-w-[38ch] md:pb-3">
            <p className="lead">{HOME.heroLead}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="#prizes" className="lux-btn">Choose a prize</Link>
              <span className="text-[14px] text-ink-muted">From {rand(minPrice)} a ticket</span>
            </div>
          </div>
        </div>

        <Link href={`/prizes/${hero.prizeSlug}`} className="lux-hero__img mt-16 block md:mt-24" aria-label={`View ${hero.prizeName}`}>
          {hero.photo ? <Image src={hero.photo} alt={hero.prizeName} fill priority sizes="92vw" /> : <span className="lux-noimg is-dark"><small>{hero.category}</small><span>{hero.prizeName}</span></span>}
          <span className="lux-hero__cap">
            <span>
              <span className="block text-[13px] tracking-[0.14em] uppercase opacity-80">The featured prize</span>
              <span className="lux-h mt-2 block">{hero.prizeName}</span>
            </span>
            <span className="text-[15px] tabular">{hero.valueCents > 0 ? `Worth ${rand(hero.valueCents).replace(".00", "")} · ` : ""}Closes {closes}</span>
          </span>
        </Link>
      </section>

      {/* Prizes */}
      <section className="page" id="prizes">
        <div className="grid-12">
          <div className="col-span-4 flex flex-wrap items-end justify-between gap-6 md:col-span-6 lg:col-span-12">
            <div>
              <p className="lux-eyebrow">The collection</p>
              <h2 className="h-xl mt-5">{rows.length} prizes, one skill.</h2>
            </div>
            <Link href="/prizes" className="lux-link" data-see-all-top>See all {rows.length} prizes</Link>
          </div>
          <div className="lux-grid col-span-4 mt-16 md:col-span-6 lg:col-span-12 lg:mt-24" data-bento>
            {featured.map((r) => <PrizeCard key={r.slug} row={r} />)}
          </div>
          <div className="col-span-4 mt-20 flex justify-center md:col-span-6 lg:col-span-12">
            <Link href="/prizes" className="edge-seeall" data-see-all>{`See all ${rows.length} prizes`}</Link>
          </div>
          <QuickAddHost tiers={tiers} />
        </div>
      </section>

      <div className="page"><hr className="lux-hair lux-hair--gold" /></div>

      {/* How it works */}
      <section className="page">
        <div className="grid-12">
          <div className="col-span-4 md:col-span-6 lg:col-span-6">
            <p className="lux-eyebrow">{HOME.howLabel}</p>
            <h2 className="h-xl mt-5">Four steps to a prize.</h2>
          </div>
          <ol className="lux-steps col-span-4 mt-16 md:col-span-6 lg:col-span-12 lg:mt-24">
            {HOW_STEPS.map((s) => (
              <li key={s.n} data-sr>
                <span className="n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="col-span-4 mt-16 md:col-span-6 lg:col-span-12">
            <Link href="/how-it-works" className="lux-link">Read the full rules</Link>
          </div>
        </div>
      </section>

      {/* Last result: one calm number */}
      <section className="page field-ink">
        <div className="grid-12 items-end gap-y-12">
          <div className="col-span-4 md:col-span-6 lg:col-span-7">
            <p className="lux-eyebrow" style={{ color: "#c9b48a" }}>{HOME.resultLabel} · {RECENT_RESULT.published}</p>
            <p className="lux-big-num tabular mt-8">
              <span data-count={RECENT_RESULT.distancePx} data-decimals="1">{RECENT_RESULT.distancePx}</span>
              <span className="ml-3 text-[0.25em] text-[#a8a397]">px from the centre</span>
            </p>
          </div>
          <div className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-9">
            <h2 className="lux-h text-[clamp(30px,3vw,44px)] leading-[1.05]">{RECENT_RESULT.winner}</h2>
            <p className="mt-3 text-[15px] text-[#a8a397]">{RECENT_RESULT.competition}</p>
            <p className="mt-6 text-[15px] text-[#a8a397] tabular">{num(RECENT_RESULT.ticketsJudged)} tickets judged by {RECENT_RESULT.judges} judges</p>
            <Link href={RECENT_RESULT.href} className="lux-btn lux-btn--light mt-10">View the result</Link>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="page">
        <div className="grid-12 text-center">
          <div className="col-span-4 md:col-span-6 lg:col-span-8 lg:col-start-3">
            <h2 className="h-xl">{HOME.closeTitle} {HOME.closeTurn}</h2>
            <p className="lead mx-auto mt-8 max-w-[44ch]">{HOME.closeLead}</p>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-8">
              <Link href="/prizes" className="lux-btn">See the prizes</Link>
              <Link href="/join" className="lux-link">Join free</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

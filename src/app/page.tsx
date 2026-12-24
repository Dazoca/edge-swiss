import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { Button } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { PrizeCard } from "@/components/prizes/PrizeCard";
import { PAST_WINNERS } from "@/lib/mock/past-winners";
import { playRows, discountTiers } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { catalogue } from "@/lib/data";
import { HOW_STEPS } from "@/lib/copy";
import { rand } from "@/lib/utils";
import { JsonLd } from "@/components/seo/JsonLd";
import { graph, organizationLd, websiteLd, DEFAULT_DESCRIPTION } from "@/lib/seo";
import type { Metadata } from "next";

const HOME_TITLE = "Spot the Ball prize competitions in South Africa";
export const metadata: Metadata = {
  title: `${HOME_TITLE} · Edge Swiss`,
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }], title: `${HOME_TITLE} · Edge Swiss`, description: DEFAULT_DESCRIPTION, url: "/", siteName: "Edge Swiss", locale: "en_ZA", type: "website" },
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

  const closesShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Johannesburg" })
    .format(new Date(live.closesAt))
    .toUpperCase();

  const liveCount = rows.filter((r) => r.live).length;
  const liveRows = rows.filter((r) => r.live);
  const lead = liveRows[0] ?? rows[0];
  const minPrice = Math.min(...rows.map((r) => r.priceCents));

  return (
    <div className="min-h-screen" data-catalogue={source}>
      <JsonLd data={graph(organizationLd(), websiteLd())} />
      <Masthead current="/" />

      {/* 1 · Hero — meta line, then the display-xl headline with one accent word */}
      <section className="page pb-14 pt-30">
        <div className="label flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <span>{live.number}</span>
          <span className="inline-flex items-center gap-2"><i aria-hidden="true" className="inline-block h-[6px] w-[6px] rounded-full bg-persimmon" />Live</span>
          <span>{rows.length} prizes</span>
          <span className="ml-auto hidden md:inline">Closes {closesShort}</span>
        </div>
        <h1 className="display-xl mt-8">
          Spot the ball.
          <br />
          Win the <span className="accent">prize.</span>
        </h1>
      </section>

      {/* 2 · Lead prize — full-bleed photograph, caption bottom-left, one bone button */}
      <section className="relative min-h-[62vh] overflow-hidden bg-ink md:min-h-[82vh]">
        {lead.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={lead.photo} alt={lead.prizeName} className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[rgba(23,22,20,0.75)] to-transparent" aria-hidden="true" />
        <div className="relative flex h-full flex-col justify-end p-5 pb-8 md:p-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="label text-bone/70">The lead prize</p>
              <p className="mt-2 max-w-[16ch] text-[22px] leading-[1.15] tracking-[-0.01em] text-bone">{lead.prizeName}</p>
              <p className="mt-1 text-[13px] text-bone/70">Worth {rand(lead.valueCents).replace(".00", "")} · from {rand(lead.priceCents)} a ticket</p>
            </div>
            <Link href={`/prizes/${lead.prizeSlug}`} className="inline-flex h-[52px] w-full items-center justify-center bg-bone px-7 text-[15px] font-medium text-ink hover:bg-white md:w-auto">
              Choose a prize →
            </Link>
          </div>
        </div>
      </section>

      {/* 3 · Prize grid — label row, then the edge-to-edge grid */}
      <section className="page pb-24 pt-30" id="prizes">
        <div className="label flex items-baseline justify-between gap-6">
          <span>The prizes</span>
          <span>{liveCount} live · <Link href="/prizes" className="underline decoration-1 underline-offset-4 hover:text-ink">View all →</Link></span>
        </div>
        <div className="mt-8 grid grid-cols-2 border-t border-rule md:grid-cols-4 md:gap-px md:bg-rule">
          {rows.map((r) => (
            <div key={r.slug} className="bg-bone">
              <PrizeCard row={r} variant="tile" />
            </div>
          ))}
        </div>
        <QuickAddHost tiers={tiers} />
      </section>

      {/* 4 · Editorial band — full-bleed B&W photograph, one display-l line */}
      <section className="relative min-h-[70vh] overflow-hidden bg-ink md:min-h-[90vh]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/video/hero-poster.jpg" alt="" className="absolute inset-0 h-full w-full object-cover grayscale" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[rgba(23,22,20,0.8)] to-transparent" aria-hidden="true" />
        <div className="relative flex min-h-[70vh] items-end p-5 pb-10 md:min-h-[90vh] md:p-12">
          <p className="display-l text-bone">
            Five judges.
            <br />
            One <span className="accent">centre.</span>
          </p>
        </div>
      </section>

      {/* 5 · How it works — label, headline, rule, four equal columns */}
      <section className="page py-24 md:py-30">
        <div className="label flex items-baseline justify-between border-b border-ink pb-2">
          <span>How it works</span>
          <span>Four steps</span>
        </div>
        <h2 className="display-l mt-8">
          Skill, not luck.
          <br />
          A straight line.
        </h2>
        <ol className="mt-12 grid grid-cols-1 gap-10 border-t border-rule pt-10 md:grid-cols-4 md:gap-6">
          {HOW_STEPS.map((s) => (
            <li key={s.n}>
              <span className="tabular block text-[88px] leading-[0.8] tracking-[-0.06em] text-persimmon md:text-[120px]">{s.n}</span>
              <h3 className="mt-4 text-[17px] font-medium leading-tight">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.55] text-taupe">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12">
          <Button href="/how-it-works">Read the full rules →</Button>
        </div>
      </section>

      {/* 6 · Recent winners — one row of six cells between hairlines */}
      <section className="page pb-24 pt-24 md:pt-30">
        <div className="label border-b border-rule pb-2">Recent winners</div>
        <ul className="grid grid-cols-2 md:grid-cols-6">
          {PAST_WINNERS.slice(0, 6).map((w) => (
            <li key={w.id} className="border-b border-rule py-6 pr-4">
              <p className="text-[15px] leading-tight">{w.name}</p>
              <p className="mt-1 text-[13px] text-taupe">{w.prize}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <Link href="/winners" className="text-[13px] underline decoration-1 underline-offset-4 hover:text-ink">See all winners →</Link>
        </div>
      </section>

      {/* 7 · Final call — green field, sage label, two-line headline, one bone button */}
      <section className="bg-green">
        <div className="page py-30 md:py-50">
          <p className="label text-sage">{liveCount} prizes live now</p>
          <h2 className="display-l mt-6 text-bone">
            One ticket.
            <br />
            <span className="text-sage">One pick.</span>
          </h2>
          <div className="mt-12">
            <Button href="/prizes" variant="bone">See the prizes →</Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

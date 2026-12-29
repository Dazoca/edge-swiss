import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Button } from "@/components/raster/Button";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { FindBall } from "@/components/home/FindBall";
import { HomePrize, homePrizes } from "@/components/home/HomePrize";
import { playRows, discountTiers } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { catalogue } from "@/lib/data";
import { HOW_STEPS, HOME } from "@/lib/copy";
import { rand } from "@/lib/utils";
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
  const liveCount = rows.filter((r) => r.live).length;
  const shown = homePrizes(rows);
  const from = rand(Math.min(...rows.map((r) => r.priceCents))).replace(".00", "");
  return (
    <div className="min-h-screen" data-catalogue={source}>
      <JsonLd data={graph(organizationLd(), websiteLd())} />
      <Masthead current="/" />
      {/* {01} Find the ball (practice, free). The ball then opens on the first four prizes. */}
      <FindBall>
        <div className="fb-shop">
          <div className="fb-head">
            <h2>Choose your prize. <em>Closest pick wins it.</em></h2>
            <p className="fb-mono">{`${liveCount} prizes · from ${from}`}</p>
          </div>
          <div className="fb-row">{shown.slice(0, 4).map((r) => <HomePrize key={r.slug} row={r} eager />)}</div>
        </div>
      </FindBall>

      {/* {02} Four more, then the full list on its own page. */}
      <section className="fb fb-rest" aria-label="More prizes">
        {shown.length > 4 ? <div className="fb-row">{shown.slice(4).map((r) => <HomePrize key={r.slug} row={r} />)}</div> : null}
        <Link href="/prizes" className="fb-btn fb-btn--bone">{`See all ${rows.length} prizes →`}</Link>
      </section>
      <QuickAddHost tiers={tiers} />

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
            <h2 className="display-l mt-4" style={{ color: "#f2f1ed" }}>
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

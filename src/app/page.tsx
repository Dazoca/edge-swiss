import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { FindBall } from "@/components/home/FindBall";
import { homePrizes, shortName } from "@/lib/home-prizes";
import { PrizeTile } from "@/components/prizes/PrizeTile";
import { PressTitle } from "@/components/motion/PressTitle";
import { worldOf } from "@/lib/worlds";
import { playRows, discountTiers } from "@/lib/data/rows";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { catalogue } from "@/lib/data";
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
  const list = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)];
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
          <div className="fb-row">{shown.slice(0, 4).map((r) => <PrizeTile key={r.slug} row={r} world={worldOf(list, r.slug)} name={shortName(r)} eager />)}</div>
        </div>
      </FindBall>

      {/* {02} Four more, then the full list on its own page. */}
      <section className="fb fb-rest" aria-label="More prizes">
        {shown.length > 4 ? <div className="fb-row">{shown.slice(4).map((r) => <PrizeTile key={r.slug} row={r} world={worldOf(list, r.slug)} name={shortName(r)} />)}</div> : null}
        <Link href="/prizes" className="fb-btn fb-btn--bone">{`See all ${rows.length} prizes →`}</Link>
      </section>
      <QuickAddHost tiers={tiers} />

      {/* {03} The rule, as something you can play with: the letters widen near the ball. */}
      <section className="hs" aria-label="How it works">
        <PressTitle as="h2" ball lines={[{ text: "Closest" }, { text: "pick" }, { text: "wins", accent: true }]} />
        <ol>
          <li><h3>Choose a prize</h3><p>Every ticket is one pick, for one prize.</p></li>
          <li><h3>Place your pick</h3><p>The ball is gone from a match photo. Mark where it was.</p></li>
          <li><h3>Five judges decide</h3><p>They mark the ball. The closest pick wins the prize.</p></li>
        </ol>
        <p className="hs-more"><Link href="/how-it-works" className="fb-btn fb-btn--bone">How it works →</Link><Link href="/free-play" className="fb-link">Free play</Link></p>
      </section>

      <Footer />
    </div>
  );
}

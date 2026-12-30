import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { OpensSoon } from "@/components/raster/OpensSoon";
import { HeroClock } from "@/components/home/HeroClock";
import { FindBall } from "@/components/home/FindBall";
import { homePrizes } from "@/lib/home-prizes";
import { PrizeTile } from "@/components/prizes/PrizeTile";
import { PressTitle } from "@/components/motion/PressTitle";
import { worldOf } from "@/lib/worlds";
import { playRows, type PlayRow } from "@/lib/data/rows";
import { HowCards } from "@/components/how/HowCards";
import { catalogue } from "@/lib/data";
import { rand } from "@/lib/utils";
import { roundName } from "@/lib/account";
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
  const rows = await playRows();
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
  const closes = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" }).format(new Date(live.closesAt)).replace(" at ", ", ");
  const liveCount = rows.filter((r) => r.live).length;
  const shown = homePrizes(rows), all = rows.length;
  const from = rand(Math.min(...rows.map((r) => r.priceCents))).replace(".00", "");
  const tile = (r: PlayRow, size: string, eager?: boolean) => <PrizeTile key={r.slug} row={r} world={worldOf(rows, r.slug)} size={size} eager={eager} />;
  return (
    <div className="min-h-screen" data-catalogue={source}>
      <JsonLd data={graph(organizationLd(), websiteLd())} />
      <Masthead current="/" />
      {/* {01} Find the ball (practice, free). The ball then opens on the first four prizes. */}
      <FindBall clock={live.status === "live" ? <HeroClock to={live.closesAt} round={roundName(live.number)} when={closes} /> : null}>
        <div className="fb-shop">
          <div className="fb-head">
            <h2>Choose your prize. <em>Closest pick wins it.</em></h2>
            <p className="fb-mono">{`${liveCount} prizes · from ${from}`}</p>
          </div>
          <div className="kd-grid kd-shop">{shown.slice(0, 4).map((r, i) => tile(r, ["big", "tall", "std", "std"][i], true))}</div>
        </div>
      </FindBall>

      {/* {02} More prizes, and the ball that opens the full list. On a phone the fourth prize moves down here. */}
      <section className="fb fb-rest" aria-label="More prizes">
        <div className="kd-grid">
          {shown[4] ? tile(shown[4], shown[5] ? "wide" : "wide kd-9") : null}
          {shown[3] ? <div className="kd-phone">{tile(shown[3], "tall pl")}</div> : null}
          {shown[5] ? tile(shown[5], "std pr") : null}
          <Link href="/prizes" className="kd-all" data-ball="night" aria-label={`See all ${all} prizes`}><span><b className="score">{all}</b>See all prizes</span></Link>
        </div>
      </section>

      {/* {03} The rule, as something you can play with: the letters widen near the ball. */}
      <section className="hs" aria-label="How it works">
        <PressTitle as="h2" ball lines={[{ text: "Closest" }, { text: "pick" }, { text: "wins", accent: true }]} />
        <HowCards />
        <p className="hs-more"><Link href="/how-it-works" className="fb-btn">How it works</Link><Link href="/free-play" className="fb-link">Free play</Link></p>
      </section>

      <Footer />
    </div>
  );
}

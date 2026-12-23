import Link from "next/link";
import Image from "next/image";
import { ManaMasthead } from "@/components/mana/ManaMasthead";
import { ManaFooter } from "@/components/mana/ManaFooter";
import { ManaStageArt, ManaFlower, ManaMascot } from "@/components/mana/ManaArt";
import { ManaArcText } from "@/components/mana/ManaArcText";
import { ManaBenefit } from "@/components/mana/ManaBenefit";
import { ManaGameControl } from "@/components/mana/ManaGameControl";
import { QuickAddButton } from "@/components/prizes/QuickAddButton";
import { Countdown } from "@/components/raster/Countdown";
import { QuickAddHost } from "@/components/prizes/QuickAdd";
import { JsonLd } from "@/components/seo/JsonLd";
import { graph, organizationLd, websiteLd, DEFAULT_DESCRIPTION } from "@/lib/seo";
import { playRows, discountTiers } from "@/lib/data/rows";
import { catalogue } from "@/lib/data";
import { latestResult } from "@/lib/data/results";
import { rand, randShort } from "@/lib/utils";
import type { Metadata } from "next";

const HOME_TITLE = "Spot the Ball prize competitions in South Africa";
export const metadata: Metadata = {
  title: `${HOME_TITLE} · Edge Swiss`,
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],
    title: `${HOME_TITLE} · Edge Swiss`,
    description: DEFAULT_DESCRIPTION,
    url: "/",
    siteName: "Edge Swiss",
    locale: "en_ZA",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: `${HOME_TITLE} · Edge Swiss`, description: DEFAULT_DESCRIPTION },
};

export default async function Home() {
  const RECENT_RESULT = await latestResult();
  const [rows, tiers] = await Promise.all([playRows(), discountTiers()]);
  const { source, period: live } = await catalogue();

  if (!live || rows.length === 0) {
    return (
      <div className="man" data-catalogue={source}>
        <ManaMasthead current="/" />
        <section className="man-stage" style={{ paddingBlock: 96 }}>
          <ManaStageArt />
          <div className="man-wrap man-stage__inner" style={{ paddingBottom: 96 }}>
            <p className="man-caps">Between competitions</p>
            <h1 className="man-section">Next competition opens soon</h1>
            <p className="man-body" style={{ maxWidth: "46ch" }}>
              One competition, many prizes. When the next opens you choose a prize, buy tickets and mark where the ball was.
              The closest pick wins.
            </p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 24 }}>
              <Link href="/winners" className="man-pill man-pill--green">Past winners →</Link>
              <Link href="/how-it-works" className="man-pill man-pill--paper">How it works →</Link>
            </div>
          </div>
        </section>
        <ManaFooter />
      </div>
    );
  }

  const closes = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Africa/Johannesburg",
  })
    .format(new Date(live.closesAt))
    .replace(",", " ·");

  const liveCount = rows.filter((r) => r.live).length;
  const minPrice = Math.min(...rows.map((r) => r.priceCents));
  const featured = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)].slice(0, 3);
  const heroPrize = featured[0];
  const heroPhoto = heroPrize?.photo;
  const diptychPairs = [featured[1], featured[2]]
    .filter((r): r is NonNullable<typeof r> => Boolean(r && r.photo))
    .map((r) => ({ src: r.photo as string, name: r.prizeName }));

  return (
    <div className="man" data-catalogue={source}>
      <JsonLd data={graph(organizationLd(), websiteLd())} />
      <ManaMasthead current="/" />

      {/* 1 — Green illustrated opening */}
      <section className="man-stage" aria-labelledby="man-hero-title">
        <ManaStageArt />
        <div className="man-wrap man-stage__inner">
          <div className="man-stage__meta">
            <span className="man-live"><i aria-hidden="true" /> Live</span>
            <span>{live.number}</span>
            <span>Closes {closes} SAST</span>
            <span className="man-muted">{liveCount} prizes live</span>
          </div>

          <h1 id="man-hero-title" className="man-section" style={{ marginTop: 18, maxWidth: "18ch" }}>
            Spot the ball. <br />Wear the win.
          </h1>

          {heroPrize ? (
            <div className="man-stage__prize">
              {heroPhoto ? (
                <Image
                  src={heroPhoto}
                  alt={`${heroPrize.prizeName} prize`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 760px, 86vw"
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <span className="man-stage__prize-word" aria-hidden="true">{heroPrize.word}</span>
              )}
              <span className="man-stage__prize-tag">{heroPrize.prizeName} · worth {randShort(heroPrize.valueCents)}</span>
            </div>
          ) : null}

          <div className="man-stage__actions">
            <Link href="/prizes" className="man-circle" aria-label="See prizes">←</Link>
            <Link href="/prizes" className="man-pill man-pill--green">Add a ticket</Link>
            <Link href="/prizes" className="man-pill man-pill--paper">See prizes</Link>
            <Link href="/practice" className="man-circle" aria-label="Practice for free">→</Link>
          </div>

          <div className="man-stage__count">
            <span className="man-caps">— all {rows.length} prizes close in</span>
            <Countdown to={live.closesAt} variant="rule" />
          </div>
        </div>
      </section>

      {/* 2 — Conversational question + benefit cards */}
      <section className="man-wrap man-question" aria-labelledby="man-question-title">
        <h2 id="man-question-title" className="man-section">
          You look. You pick. <br />The closest eye wins.
        </h2>
        <div className="man-benefits">
          <ManaBenefit kind="accuracy" title="Accuracy" body="Mark where the ball was. The shortest straight-line pick wins the prize." />
          <ManaBenefit kind="prizes" title="Prizes" body="Cars, gold, watches, travel, tech and cash. One competition, many prizes." />
          <ManaBenefit kind="skill" title="Skill" body="Five judges set the mark. No draw, no random number — the closest pick takes it." />
          <ManaBenefit kind="practice" title="Free practice" body="Warm up on practice photos and the daily challenge. No purchase needed." />
        </div>
      </section>

      {/* 3 — Full-bleed diptych photo interlude */}
      {diptychPairs.length > 0 ? (
        <section className="man-diptych" aria-label="This week's prizes">
          {diptychPairs.map((p, i) => (
            <div className="man-diptych__cell" key={p.src + i}>
              <Image src={p.src} alt={p.name} fill sizes="(min-width: 768px) 50vw, 100vw" />
              <span className="man-diptych__cap">{p.name}</span>
            </div>
          ))}
        </section>
      ) : null}

      {/* 4 — Monumental chapter word + browse strip */}
      <section className="man-wrap man-browse" aria-labelledby="man-prizes-title">
        <div className="man-browse__head">
          <h2 id="man-prizes-title" className="man-display">Prizes</h2>
          <Link href="/prizes" className="man-utility">See all prizes →</Link>
        </div>

        <div className="man-strip">
          {featured.map((row, i) => {
            const tones = ["green", "yellow", "blue", "pink"] as const;
            const tone = tones[i % tones.length];
            return (
              <article key={row.slug} className={"man-tile man-tile--" + tone}>
                <div className="man-tile__bg" />
                <div className="man-tile__body">
                  <div className="man-tile__top">
                    <span>{row.number}</span>
                    <span>from {rand(row.priceCents)}</span>
                  </div>
                  {row.photo ? (
                    <div className="man-tile__photo">
                      <Image src={row.photo} alt={row.prizeName} fill sizes="(min-width: 768px) 33vw, 100vw" className="man-tile__img" />
                    </div>
                  ) : null}
                  <div className="man-tile__foot-wrap">
                    <h3 className="man-tile__title">{row.prizeName}</h3>
                    <p className="man-tile__foot">
                      <span>worth {randShort(row.valueCents)}</span>
                      <span>{row.live ? "● Live" : "Opens soon"}</span>
                    </p>
                  </div>
                </div>
                <Link href={"/prizes/" + row.prizeSlug} className="man-tile__whole" aria-label={"View " + row.prizeName} />
              </article>
            );
          })}
        </div>

        <div className="man-tile-actions">
          {featured.map((row) => (
            <div className="man-tile-action" key={"act-" + row.slug}>
              {row.live ? <QuickAddButton row={row} /> : null}
            </div>
          ))}
        </div>

      </section>

      {/* 5 — Yellow social scene */}
      <section className="man-social" aria-labelledby="man-social-title">
        <ManaFlower className="man-flower" size={120} />
        <div className="man-wrap man-social__inner">
          <div className="man-collage">
            {featured
              .filter((row) => Boolean(row.photo))
              .map((row) => (
                <figure key={row.slug}>
                  <Image src={row.photo as string} alt={row.prizeName} fill sizes="(min-width: 900px) 24vw, 45vw" />
                </figure>
              ))}
            <figure>
              <Image src="/video/hero-poster.jpg" alt="Spot the Ball match photo" fill sizes="(min-width: 900px) 24vw, 45vw" />
            </figure>
          </div>
          <div style={{ position: "relative" }}>
            <ManaArcText className="man-arc" text="Closest pick wins" />
            <ManaFlower className="man-flower" size={96} style={{ right: "-4%", top: "-14%" }} />
            <h2 id="man-social-title" className="man-social__heading">
              The closest pick <br />takes it all.
            </h2>
            <p className="man-body" style={{ maxWidth: "34ch", marginTop: 18 }}>
              Real winners, real prizes. Read how the last competition landed, then take your own shot.
            </p>
            <div className="man-social__row">
              <Link href="/winners" className="man-social__disk" aria-label="See the winners">↗</Link>
              <Link href="/winners" className="man-utility">See winners</Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6 — Illustrated playground closing */}
      <section className="man-wrap man-playground" aria-labelledby="man-play-title">
        <div className="man-playground__inner">
          <div>
            <h2 id="man-play-title" className="man-section">Come and play.</h2>
            <p className="man-body" style={{ maxWidth: "36ch", marginTop: 16 }}>
              No purchase needed to practise. Warm your eye, then go for the prize.
            </p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 22 }}>
              <Link href="/prizes" className="man-pill man-pill--red">Play for a prize</Link>
              <Link href="/practice" className="man-utility">Free practice</Link>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 20 }}>
            <ManaMascot className="" />
            <ManaGameControl />
          </div>
        </div>
      </section>

      <ManaFooter />
      <QuickAddHost tiers={tiers} />
    </div>
  );
}

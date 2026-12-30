import { notFound } from "next/navigation";
import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { PhotoViewerProvider } from "@/components/prizes/PhotoViewer";
import { PrizeArt } from "@/components/prizes/PrizeArt";
import { PrizeOrder, TicketBar, TicketPanel } from "@/components/prizes/PrizeOrder";
import { PrizeStory } from "@/components/prizes/PrizeStory";
import { TimeLeft } from "@/components/raster/TimeLeft";
import { uploadedImages } from "@/lib/brand";
import { Footer } from "@/components/raster/Footer";
import { listOffers, getPrize, getOffer } from "@/lib/data";
import { discountTiers, playRows } from "@/lib/data/rows";
import { PrizeWorld } from "@/components/prizes/PrizeWorld";
import { shortName } from "@/lib/home-prizes";
import { nameLines, worldAt } from "@/lib/worlds";
import { money, randShort } from "@/lib/utils";
import { PlayResponsibly } from "@/components/trust/PlayResponsibly";
import { PaymentTrust } from "@/components/trust/PaymentTrust";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl, breadcrumbLd, graph, SITE_NAME, SITE_URL, zar } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [prize, offer] = await Promise.all([getPrize(slug), getOffer(slug)]);
  if (!prize) return { title: "Prize not found", robots: { index: false } };
  const from = offer ? ` Tickets from R${Math.round(offer.ticketPriceCents / 100)}.` : "";
  const title = `Win a ${prize.brand} ${prize.model} — spot the ball`;
  const description = `Win this ${prize.brand} ${prize.model}, worth ${randShort(prize.rrpCents)}. Spot the ball and place the closest pick to win. South African skill competition.${from}`.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/prizes/${slug}` },
    openGraph: {
      title: `${title} · Edge Swiss`,
      description,
      url: `/prizes/${slug}`,
      siteName: SITE_NAME,
      locale: "en_ZA",
      type: "website",
      images: [{ url: `/prizes/${slug}/opengraph-image`, width: 1200, height: 630, alt: `${prize.brand} ${prize.model} — ${randShort(prize.rrpCents)} prize` }],
    },
    twitter: { card: "summary_large_image", title: `${title} · Edge Swiss`, description, images: [`/prizes/${slug}/opengraph-image`] },
  };
}

function prizeLd(prize: Awaited<ReturnType<typeof getPrize>>, offer: Awaited<ReturnType<typeof getOffer>>) {
  if (!prize || !offer) return null;
  const url = `${SITE_URL}/prizes/${prize.slug}`;
  const live = offer.status === "live";
  const photo = (prize.images ?? []).find((u) => u.startsWith("http") || u.startsWith("/"));
  return graph(
    {
      "@type": "Product",
      name: `${prize.brand} ${prize.model}`,
      description: prize.description,
      sku: prize.slug,
      brand: { "@type": "Brand", name: prize.brand },
      image: photo ? absoluteUrl(photo) : undefined,
      offers: {
        "@type": "Offer",
        url,
        price: zar(offer.ticketPriceCents),
        priceCurrency: "ZAR",
        availability: live ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
        validThrough: offer.closesAt,
        seller: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        itemOffered: { "@type": "Product", name: `${prize.brand} ${prize.model}` },
        priceSpecification: { "@type": "UnitPriceSpecification", price: zar(offer.ticketPriceCents), priceCurrency: "ZAR", unitText: "entry ticket (one pick)" },
      },
    },
    breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Prizes", path: "/prizes" },
      { name: `${prize.brand} ${prize.model}`, path: `/prizes/${prize.slug}` },
    ])
  );
}

export async function generateStaticParams() {
  return (await listOffers()).map((c) => ({ slug: c.prizeSlug }));
}

export default async function PrizePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prize = await getPrize(slug);
  if (!prize) notFound();
  const competition = (await listOffers()).find((c) => c.prizeSlug === slug);
  if (!competition) notFound();

  const live = competition.status === "live";
  const photos = uploadedImages(prize.images);
  const name = `${prize.brand} ${prize.model}`;
  const [tiers, rows] = await Promise.all([discountTiers(), playRows()]);
  const list = [...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)], place = Math.max(0, list.findIndex((r) => r.slug === competition.slug));
  const world = worldAt(place);
  const open = list.filter((r) => r.live), after = list.length > 1 ? list.slice(place + 1).find((r) => r.live) ?? open[0] : undefined;
  const next = after && after.slug !== competition.slug ? after : undefined, nextWorld = next ? worldAt(list.indexOf(next)) : world;
  const nextLines = next ? nameLines(shortName(next)) : [];
  const about = (prize.description ?? "").trim(), cash = prize.cashAlternativeCents, choice = cash > 0 && cash < prize.rrpCents;
  const tz = { timeZone: "Africa/Johannesburg" } as const;
  const closesLong = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false, ...tz }).format(new Date(competition.closesAt)).replace(" at ", ", ");

  return (
    <PhotoViewerProvider photos={photos} alt={name}>
    <PrizeOrder slug={competition.slug} priceCents={competition.ticketPriceCents} tiers={tiers}>
    <div className="min-h-screen">
      {(() => { const ld = prizeLd(prize, competition); return ld ? <JsonLd data={ld} /> : null; })()}
      <Masthead current="/prizes" />

      <main className="min-w-0">
        <PrizeWorld brand={prize.brand} model={prize.model} photo={photos[0]} photos={photos.length} about={about.length > 0} world={world} valueCents={prize.rrpCents} closes={closesLong} live={live} />

        {photos.length > 0 || about ? <PrizeStory photos={photos} about={about} name={name} world={world} /> : null}

        <section className="pc" aria-label="How it is won">
          {choice ? (
            <>
              <h2 className="ph"><span>Keep it, or</span> <span>take <em className="tabular">{money(cash)}</em></span></h2>
              <p>If you win, you choose: the prize, or the cash.</p>
            </>
          ) : <h2 className="ph"><span>The closest</span> <span>pick wins</span></h2>}
          <dl>
            <div><dt>Closes</dt><dd>{closesLong}<small><TimeLeft to={competition.closesAt} />{competition.ticketsSold > 0 ? `, ${competition.ticketsSold.toLocaleString("en-ZA")} ${competition.ticketsSold === 1 ? "ticket" : "tickets"} sold` : ""}</small></dd></div>
            <div><dt>Judged by</dt><dd>Five independent experts<small>Each one marks where they believe the ball was. An attorney signs off the result. <Link href="/judging">Read how judging works</Link></small></dd></div>
            <div><dt>Who wins</dt><dd>The closest pick<small>One ticket is one pick on the match photo.</small></dd></div>
          </dl>
        </section>

        {live ? (
          <TicketPanel world={world}>
            <PlayResponsibly />
            <PaymentTrust />
          </TicketPanel>
        ) : (
          <section className="pt pt--soon" data-world={world}>
            <h2 className="ph"><span>Tickets open</span> <span>soon</span></h2>
            <Link href="/free-play" className="wd-go">Try a free go</Link>
          </section>
        )}

        {next ? (
          <Link className="pn" data-world={nextWorld} data-ball={nextWorld} href={`/prizes/${next.prizeSlug}`} aria-label={`Next prize: ${next.prizeName}`}>
            <span className="pn-tag">Next prize</span>
            <span className="pn-name" style={{ ["--c" as string]: Math.max(...nextLines.map((l) => l.length), 8) }}>{nextLines.map((l) => <span key={l}>{l}</span>)}</span>
            <span className="pn-art"><PrizeArt photo={next.photo} alt="" word="" sizes="(min-width: 900px) 58vw, 92vw" /></span>
          </Link>
        ) : null}

        <Footer />
      </main>
      {live ? <TicketBar photo={photos[0]} name={name} /> : null}
    </div>
    </PrizeOrder>
    </PhotoViewerProvider>
  );
}

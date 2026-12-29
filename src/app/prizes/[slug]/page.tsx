import { notFound } from "next/navigation";
import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { BuyBar } from "@/components/raster/BuyBar";
import { PhotoViewerProvider, PrizePhotos, PrizeGalleryColumns } from "@/components/prizes/PhotoViewer";
import { prizeField, uploadedImages } from "@/lib/brand";
import { Footer } from "@/components/raster/Footer";
import { listOffers, getPrize, getOffer } from "@/lib/data";
import { discountTiers, playRows } from "@/lib/data/rows";
import { PrizeWorld } from "@/components/prizes/PrizeWorld";
import { worldOf } from "@/lib/worlds";
import { rand, randShort } from "@/lib/utils";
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
  const world = worldOf([...rows.filter((r) => r.live), ...rows.filter((r) => !r.live)], competition.slug);
  const tz = { timeZone: "Africa/Johannesburg" } as const;
  const closesLabel = `Closes ${new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, ...tz }).format(new Date(competition.closesAt)).replace(",", " ·")}`;
  const closesLong = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false, ...tz }).format(new Date(competition.closesAt)).replace(" at ", ", ");

  return (
    <PhotoViewerProvider photos={photos} label={competition.number} alt={`${prize.brand} ${prize.model}`}>
    <div className="min-h-screen">
      {(() => { const ld = prizeLd(prize, competition); return ld ? <JsonLd data={ld} /> : null; })()}
      <Masthead current="/prizes" />
      {live ? (
        <div><BuyBar slug={competition.slug} priceCents={competition.ticketPriceCents} closesAt={competition.closesAt} name={name} tiers={tiers} closesLabel={closesLabel} /></div>
      ) : null}

      <main className="min-w-0">
        <PrizeWorld
          slug={competition.slug}
          brand={prize.brand}
          model={prize.model}
          photo={photos[0]}
          world={world}
          valueCents={prize.rrpCents}
          priceCents={competition.ticketPriceCents}
          closes={closesLong}
          live={live}
          tiers={tiers}
        />

        {photos.length > 1 ? (
          <section aria-label="Photos">
            <div className="lg:hidden"><PrizePhotos photos={photos} alt={name} /></div>
            <div className="hidden lg:block"><PrizeGalleryColumns photos={photos} alt={name} /></div>
          </section>
        ) : null}

        <section className="page">
          <div className="pb-16 pt-6 lg:pb-24 lg:pt-12">
            <div className="lg:mx-auto lg:max-w-[860px]">
              {live ? null : (
                <p className="mt-2 text-[16px] text-taupe">Tickets open soon. Until then, try a <Link href="/free-play" className="text-ink underline underline-offset-4">free go →</Link></p>
              )}

              <dl className="edge-facts mt-10">
                <div><dt>Prize value</dt><dd className="tabular">{rand(prize.rrpCents)}</dd></div>
                <div><dt>Cash alternative</dt><dd className="tabular">{rand(prize.cashAlternativeCents)}</dd></div>
                <div><dt>Ticket price</dt><dd className="tabular">{rand(competition.ticketPriceCents)}</dd></div>
                <div><dt>Closes</dt><dd className="tabular">{closesLong}</dd></div>
                <div><dt>Judged by</dt><dd>Five independent experts</dd></div>
                {competition.ticketsSold > 0 ? <div><dt>Tickets sold</dt><dd className="tabular">{competition.ticketsSold.toLocaleString("en-ZA")}</dd></div> : null}
              </dl>

              {prize.description ? (
                <div className="mt-12">
                  <p className="label">The prize</p>
                  <p className="mt-3 max-w-[60ch] text-[16px] leading-[1.6] text-ink">{prize.description}</p>
                </div>
              ) : null}

              <div className="mt-12">
                <p className="label">How it is judged</p>
                <p className="mt-3 max-w-[60ch] text-[16px] leading-[1.6] text-taupe">
                  When the competition closes, five football experts each mark where they believe the ball sat.
                  An independent attorney signs off the consensus. The pick closest to that mark wins.
                </p>
                <Link href="/judging" className="mt-4 inline-block text-[15px] text-ink underline decoration-1 underline-offset-4">
                  Read the judging process →
                </Link>
              </div>

              <div className="mt-12 pb-12 lg:pb-0">
                {live ? <PlayResponsibly /> : null}
                <PaymentTrust className="mt-4" />
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </div>
    </PhotoViewerProvider>
  );
}

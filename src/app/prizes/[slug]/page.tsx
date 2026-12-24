import { notFound } from "next/navigation";
import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button, TextLink } from "@/components/raster/Button";
import { PrizeField } from "@/components/motion/PrizeField";
import { Lines } from "@/components/motion/Lines";
import { AddToBasket } from "@/components/basket/AddToBasket";
import { BuyBar } from "@/components/raster/BuyBar";
import { Countdown } from "@/components/raster/Countdown";
import { PhotoViewerProvider, PhotoGallery, ViewPhotosButton } from "@/components/prizes/PhotoViewer";
import { prizeField, uploadedImages } from "@/lib/brand";
import { BundlePicker } from "@/components/raster/BundlePicker";
import { Footer } from "@/components/raster/Footer";
import { listOffers, getPrize, getOffer } from "@/lib/data";
import { discountTiers } from "@/lib/data/rows";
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
  const field = prizeField(prize.slug, prize);
  const photos = uploadedImages(prize.images);
  const closes = new Date(competition.closesAt);

  return (
    <PhotoViewerProvider photos={photos} label={competition.number} alt={`${prize.brand} ${prize.model}`}>
    <div className="min-h-screen pb-[76px] md:pb-0">
      {(() => { const ld = prizeLd(prize, competition); return ld ? <JsonLd data={ld} /> : null; })()}
      <Masthead current="/prizes" />
      {live ? (
        <div id="play" className="scroll-mt-24"><BuyBar slug={competition.slug} priceCents={competition.ticketPriceCents} closesAt={competition.closesAt} name={`${prize.brand} ${prize.model}`} tiers={await discountTiers()} closesLabel={`Closes ${new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" }).format(new Date(competition.closesAt)).replace(",", " ·")}`} /></div>
      ) : null}

      <div>
        <main className="min-w-0">
          <section className="page border-b border-rule">
            <div className="grid-12 pt-6 pb-10">
              <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
                <MetaLabel className="text-ink">{competition.number}</MetaLabel>
                <MetaLabel className={live ? "edge-live" : undefined}>
                  {live ? "Live now" : "Opens soon"}
                </MetaLabel>
              </div>

              <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-6">
                <Lines
                  as="h1"
                  className="h-xl"
                  lines={[{ text: prize.model }, { text: prize.brand, faint: true }]}
                />

                <p className="lead mt-6 max-w-[48ch] text-ink-muted">{prize.description}</p>

                <div className="mt-8 flex items-end gap-8 border-t border-rule pt-5">
                  <div>
                    <MetaLabel>Prize value</MetaLabel>
                    <p className="tabular mt-1 font-display text-[44px] font-semibold leading-none tracking-[-0.04em]" data-count={prize.rrpCents / 100} data-prefix="R">
                      {randShort(prize.rrpCents)}
                    </p>
                  </div>
                  <div>
                    <MetaLabel>Cash alternative</MetaLabel>
                    <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-ink">
                      {randShort(prize.cashAlternativeCents)}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6">
                  {live ? (
                    <AddToBasket slug={competition.slug}>
                      <TextLink href="/how-it-works">How it works →</TextLink>
                    </AddToBasket>
                  ) : (
                    <>
                      <Button disabled>Opens soon</Button>
                      <TextLink href="/how-it-works">How it works →</TextLink>
                    </>
                  )}
                </div>
                {live ? <PlayResponsibly className="mt-3" /> : null}

                <ol className="mt-8 grid grid-cols-1 gap-4 border-t border-rule pt-5 sm:grid-cols-3">
                  {[
                    ["01", "Buy a ticket", "One pick on the match photo"],
                    ["02", "Mark the ball", "Drag your pick to the centre"],
                    ["03", "Closest wins", "Five judges mark the ball"],
                  ].map(([n, title, body]) => (
                    <li key={n} className="flex flex-col gap-1">
                      <span className="meta text-ink-muted">{n}</span>
                      <span className="font-display text-[15px] font-medium leading-tight tracking-[-0.01em] text-ink">{title}</span>
                      <span className="text-[13px] leading-[18px] text-ink-muted">{body}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-6 lg:mt-8">
                <div className="group relative" data-sr>
                  <PrizeField
                    tone={field.tone}
                    word={field.word}
                    src={photos[0]}
                    left={`${competition.number} · ${prize.brand}`}
                    right={randShort(prize.rrpCents)}
                    alt={`${prize.brand} ${prize.model}`}
                    imageWidth={competition.imageWidth}
                    imageHeight={competition.imageHeight}
                  />
                  <ViewPhotosButton />
                </div>
              </div>
            </div>
          </section>

          {photos.length > 0 ? (
            <section className="page border-b border-rule">
              <div className="py-10">
                <p className="meta text-ink">Photos</p>
                <PhotoGallery photos={photos} alt={`${prize.brand} ${prize.model}`} />
              </div>
            </section>
          ) : null}

          {live ? (
            <section className="page field-heat">
              <div className="flex flex-wrap items-end justify-between gap-6 py-8">
                <div>
                  <MetaLabel>{`${competition.number} · the whole competition closes in`}</MetaLabel>
                  <div className="mt-3">
                    <Countdown to={competition.closesAt} size="lg" />
                  </div>
                </div>
                {competition.ticketsSold > 0 ? <MetaLabel className="text-ink">{competition.ticketsSold.toLocaleString("en-US")} tickets sold</MetaLabel> : null}
              </div>
            </section>
          ) : null}

          <section className="page border-b border-rule">
            <div className="grid-12 py-12">
              <div className="col-span-4 md:col-span-6 lg:col-span-5">
                <p className="meta text-ink">Tickets</p>
                <div className="mt-4">
                  <BundlePicker tiers={await discountTiers()} priceCents={competition.ticketPriceCents} slug={live ? competition.slug : undefined} number={competition.number} />
                </div>
                {live ? <PlayResponsibly className="mt-3" /> : null}
                <PaymentTrust className="mt-4" />
              </div>

              <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-5 lg:col-start-8 lg:mt-0">
                <p className="meta text-ink">The details</p>
                <div className="mt-4">
                  <SpecTable
                    rows={[
                      { label: "Ticket price", value: rand(competition.ticketPriceCents) },
                      { label: "Prize value", value: randShort(prize.rrpCents) },
                      { label: "Cash alternative", value: randShort(prize.cashAlternativeCents) },
                      { label: "Category", value: prize.bodyType },
                      { label: "Closes", value: closes.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" }) },
                    ]}
                  />
                </div>

                <div className="mt-8 border-t border-rule pt-4">
                  <p className="meta text-ink-muted">How it is judged</p>
                  <p className="mt-2 max-w-[56ch] text-[15px] leading-6 text-ink-muted">
                    Five football experts independently mark where the ball sat. An independent
                    attorney signs off the consensus. The pick with the shortest straight-line
                    distance to that mark wins.
                  </p>
                  <div className="mt-4">
                    <Link href="/judging" className="edge-link text-[13px] font-medium uppercase tracking-[0.06em]">
                      Read the judging process →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <Footer />
        </main>
      </div>
    </div>
    </PhotoViewerProvider>
  );
}

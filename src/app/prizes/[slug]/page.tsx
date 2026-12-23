import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ManaMasthead } from "@/components/mana/ManaMasthead";
import { ManaFooter } from "@/components/mana/ManaFooter";
import { ManaFlower } from "@/components/mana/ManaArt";
import { AddToBasket } from "@/components/basket/AddToBasket";
import { PrizeField } from "@/components/motion/PrizeField";
import { BuyBar } from "@/components/raster/BuyBar";
import { Countdown } from "@/components/raster/Countdown";
import { PhotoViewerProvider, PhotoGallery, ViewPhotosButton } from "@/components/prizes/PhotoViewer";
import { prizeField, uploadedImages } from "@/lib/brand";
import { BundlePicker } from "@/components/raster/BundlePicker";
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
    ]),
  );
}

export async function generateStaticParams() {
  return (await listOffers()).map((c) => ({ slug: c.prizeSlug }));
}

export default async function PrizePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prize = await getPrize(slug);
  if (!prize) notFound();
  const competition = (await listOffers()).find((c) => c.prizeSlug === slug);
  if (!competition) notFound();

  const live = competition.status === "live";
  const field = prizeField(prize.slug, prize);
  const photos = uploadedImages(prize.images);
  const closes = new Date(competition.closesAt);
  const closeLabel = closes.toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" });

  return (
    <PhotoViewerProvider photos={photos} label={competition.number} alt={`${prize.brand} ${prize.model}`}>
      <div className="man">
        {(() => { const ld = prizeLd(prize, competition); return ld ? <JsonLd data={ld} /> : null; })()}
        <ManaMasthead current="/prizes" />

        {live ? (
          <div id="play" className="scroll-mt-24">
            <BuyBar slug={competition.slug} priceCents={competition.ticketPriceCents} closesAt={competition.closesAt} />
          </div>
        ) : null}

        <main className="min-w-0">
          <section className="man-wrap" style={{ paddingBlock: "clamp(32px, 4vw, 64px)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 26px", alignItems: "center" }} className="man-caps">
              <span>{competition.number}</span>
              <span className={live ? "man-live" : undefined}>
                {live ? (<><i aria-hidden="true" /> Live now</>) : "Opens soon"}
              </span>
              <span>Closes {closeLabel}</span>
            </div>

            <div className="man-pair" style={{ marginTop: 24, alignItems: "start" }}>
              {/* Left: the live photo / pick surface */}
              <div>
                <div style={{ position: "relative" }}>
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
                  <ManaFlower className="man-flower" size={72} style={{ left: -22, top: -22 }} />
                </div>
              </div>

              {/* Right: paired content */}
              <div>
                <h1 className="man-section" style={{ textWrap: "balance" }}>
                  {prize.model} <span className="man-muted">{prize.brand}</span>
                </h1>
                <p className="man-body" style={{ marginTop: 16, maxWidth: "44ch" }}>
                  {prize.description}
                </p>

                <div className="man-pair" style={{ gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 26 }}>
                  <div className="man-fact" style={{ borderBottom: "1px solid var(--m-ink)", display: "block" }}>
                    <b className="man-caps" style={{ opacity: 0.65 }}>Prize value</b>
                    <p className="man-tile-title" style={{ marginTop: 6 }}>{randShort(prize.rrpCents)}</p>
                  </div>
                  <div className="man-fact" style={{ display: "block" }}>
                    <b className="man-caps" style={{ opacity: 0.65 }}>Cash alternative</b>
                    <p className="man-tile-title" style={{ marginTop: 6 }}>{randShort(prize.cashAlternativeCents)}</p>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18, marginTop: 28 }}>
                  {live ? (
                    <AddToBasket slug={competition.slug} />
                  ) : (
                    <button type="button" className="man-pill man-pill--paper" disabled>Opens soon</button>
                  )}
                  <Link href="/how-it-works" className="man-utility">How it works →</Link>
                </div>
                {live ? <PlayResponsibly className="mt-3" /> : null}
              </div>
            </div>
          </section>

          {photos.length > 0 ? (
            <section className="man-wrap" style={{ borderTop: "1px solid var(--m-ink)", paddingBlock: 32 }}>
              <p className="man-caps m-0">Photos</p>
              <div style={{ marginTop: 16 }}>
                <PhotoGallery photos={photos} alt={`${prize.brand} ${prize.model}`} />
              </div>
            </section>
          ) : null}

          {live ? (
            <section className="man-wrap" style={{ borderTop: "1px solid var(--m-ink)", paddingBlock: 32 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "end", justifyContent: "space-between", gap: 24 }}>
                <div>
                  <p className="man-caps m-0">{competition.number} · the whole competition closes in</p>
                  <div style={{ marginTop: 14 }}>
                    <Countdown to={competition.closesAt} size="lg" />
                  </div>
                </div>
                {competition.ticketsSold > 0 ? (
                  <p className="man-caps m-0">{competition.ticketsSold.toLocaleString("en-US")} tickets sold</p>
                ) : null}
              </div>
            </section>
          ) : null}

          <section className="man-wrap" style={{ borderTop: "1px solid var(--m-ink)", paddingBlock: 36 }}>
            <div className="man-pair">
              <div>
                <p className="man-caps m-0">Tickets</p>
                <div style={{ marginTop: 16 }}>
                  <BundlePicker
                    tiers={await discountTiers()}
                    priceCents={competition.ticketPriceCents}
                    slug={live ? competition.slug : undefined}
                    number={competition.number}
                  />
                </div>
                {live ? <PlayResponsibly className="mt-3" /> : null}
                <PaymentTrust className="mt-4" />
              </div>

              <div>
                <p className="man-caps m-0">The details</p>
                <dl style={{ marginTop: 16, marginBottom: 0 }}>
                  {[
                    ["Ticket price", rand(competition.ticketPriceCents)],
                    ["Prize value", randShort(prize.rrpCents)],
                    ["Cash alternative", randShort(prize.cashAlternativeCents)],
                    ["Category", prize.bodyType],
                    ["Closes", closeLabel],
                  ].map(([k, v]) => (
                    <div className="man-fact" key={k as string}>
                      <dt>{k}</dt>
                      <dd className="m-0" style={{ textAlign: "right" }}>{v}</dd>
                    </div>
                  ))}
                </dl>

                <div style={{ marginTop: 26 }}>
                  <p className="man-caps m-0" style={{ opacity: 0.65 }}>How it is judged</p>
                  <p className="man-small" style={{ marginTop: 10, maxWidth: "52ch" }}>
                    Five football experts independently mark where the ball sat. An independent attorney signs off the consensus.
                    The pick with the shortest straight-line distance to that mark wins.
                  </p>
                  <div style={{ marginTop: 14 }}>
                    <Link href="/judging" className="man-utility">Read the judging process →</Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <ManaFooter />
        </main>
      </div>
    </PhotoViewerProvider>
  );
}

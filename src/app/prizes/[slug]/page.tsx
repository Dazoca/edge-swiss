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
import { PhotoViewerProvider, PrizePhotos, PrizeGalleryColumns } from "@/components/prizes/PhotoViewer";
import { AddTicketsButton } from "@/components/basket/AddTicketsButton";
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
  const name = `${prize.brand} ${prize.model}`;
  const tiers = await discountTiers();
  const issue = `Issue ${competition.number.replace(/^N°\s*/, "")}`;
  const tz = { timeZone: "Africa/Johannesburg" } as const;
  const closesLabel = `Closes ${new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, ...tz }).format(new Date(competition.closesAt)).replace(",", " ·")}`;
  const closesLong = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false, ...tz }).format(new Date(competition.closesAt)).replace(" at ", " · ").replace(",", " ·");

  return (
    <PhotoViewerProvider photos={photos} label={competition.number} alt={`${prize.brand} ${prize.model}`}>
    <div className="min-h-screen pb-[92px] lg:pb-0">
      {(() => { const ld = prizeLd(prize, competition); return ld ? <JsonLd data={ld} /> : null; })()}
      <Masthead current="/prizes" />
      {live ? (
        <div id="play" className="scroll-mt-24"><BuyBar slug={competition.slug} priceCents={competition.ticketPriceCents} closesAt={competition.closesAt} name={name} tiers={tiers} closesLabel={closesLabel} /></div>
      ) : null}

      <main className="min-w-0">
        <section className="lg:page">
          <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:pt-8 lg:pb-16">
            {/* Phone: edge-to-edge carousel. Desktop: full-bleed photo columns with a floating card. */}
            <div className="lg:hidden">
              {photos.length > 0 ? (
                <PrizePhotos photos={photos} alt={name} />
              ) : (
                <div className="aspect-[4/5] bg-[#e2dbcb]" aria-hidden />
              )}
            </div>

            {/* Desktop: Hermès-style gallery columns + floating buy card */}
            <div className="hidden lg:col-span-12 lg:block lg:relative">
              <PrizeGalleryColumns photos={photos} alt={name} />
              <div className="edge-buycard">
                <p className="label text-taupe">{issue} · {closesLabel}</p>
                <h1 className="mt-2 font-display text-[26px] font-medium leading-[1.05] tracking-[-0.03em]">
                  {prize.brand} <span className="accent">{prize.model}</span>
                </h1>
                <p className="mt-3 text-[15px] text-ink">Worth <span className="tabular">{rand(prize.rrpCents)}</span></p>
                {live ? (
                  <div className="mt-4">
                    <Countdown to={competition.closesAt} variant="blocks" />
                  </div>
                ) : null}
                {live ? (
                  <AddTicketsButton className="mt-5" slug={competition.slug} name={name} priceCents={competition.ticketPriceCents} tiers={tiers} closesLabel={closesLabel} />
                ) : (
                  <p className="mt-5 text-[14px] text-taupe">Tickets open soon.</p>
                )}
              </div>
            </div>
            <div className="page lg:col-span-12 lg:mx-auto lg:max-w-[760px] lg:px-0 lg:pt-12">
              <p className="label mt-6 lg:hidden">
                {issue} · {live ? <span className="text-ink"><span aria-hidden className="mr-1 inline-block h-[6px] w-[6px] translate-y-[-1px] rounded-full" style={{ background: "var(--persimmon)" }} />Live</span> : "Opens soon"}
              </p>
              <h1 className="display-l edge-prize-title mt-3 lg:hidden">
                {prize.brand}
                <br />
                <span className="accent">{prize.model}</span>
              </h1>
              <p className="edge-pr-worth mt-4 text-[17px] leading-[1.4] text-ink lg:hidden">
                <span className="edge-pr-worth__num">{rand(prize.rrpCents).replace(".00", "")}</span>
                <span className="text-taupe"> · From <span className="tabular">{rand(competition.ticketPriceCents)}</span> a ticket</span>
              </p>

              {live ? (
                <div className="edge-pr-count mt-8 lg:hidden">
                  <p className="label">Closes in</p>
                  <div className="mt-3">
                    <Countdown to={competition.closesAt} variant="blocks" />
                  </div>
                </div>
              ) : null}

              {live ? (
                <AddTicketsButton className="mt-8 hidden lg:hidden" slug={competition.slug} name={name} priceCents={competition.ticketPriceCents} tiers={tiers} closesLabel={closesLabel} />
              ) : (
                <p className="mt-8 text-[15px] text-taupe">Tickets open soon. Check back, or try a <Link href="/practice" className="text-ink underline underline-offset-4">free practice pick →</Link></p>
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

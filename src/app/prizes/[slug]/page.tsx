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
import Image from "next/image";
import { prizeField, uploadedImages } from "@/lib/brand";
import { VerticalType } from "@/components/raster/VerticalType";
import { BundlePicker } from "@/components/raster/BundlePicker";
import { Footer } from "@/components/raster/Footer";
import { listCompetitions, getPrize } from "@/lib/data";
import { rand, randShort } from "@/lib/utils";

export async function generateStaticParams() {
  return (await listCompetitions()).map((c) => ({ slug: c.prizeSlug }));
}

export default async function PrizePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prize = await getPrize(slug);
  if (!prize) notFound();
  const competition = (await listCompetitions()).find((c) => c.prizeSlug === slug);
  if (!competition) notFound();

  const live = competition.status === "live";
  const field = prizeField(prize.slug, prize);
  const photos = uploadedImages(prize.images);
  const closes = new Date(competition.closesAt);

  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />
      {live ? (
        <BuyBar slug={competition.slug} priceCents={competition.ticketPriceCents} closesAt={competition.closesAt} />
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-[120px_minmax(0,1fr)]">
        <div className="sticky top-0 hidden h-screen md:block">
          <VerticalType>{prize.brand}</VerticalType>
        </div>

        <main className="min-w-0">
          <section className="page border-b border-rule">
            <div className="grid-12 pt-6 pb-10">
              <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
                <MetaLabel className="text-ink">{`{01} ${competition.number}`}</MetaLabel>
                <MetaLabel className={live ? "text-signal-ink" : undefined}>
                  {live ? "● Live now" : "Opens soon"}
                </MetaLabel>
              </div>

              <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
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
                    <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-cobalt">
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
              </div>

              <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-5 lg:mt-8">
                <div className="group" data-sr>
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
                </div>
              </div>
            </div>
          </section>

          {photos.length > 1 ? (
            <section className="page border-b border-rule">
              <div className="py-10">
                <p className="meta text-ink">{`{02} Photos`}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {photos.map((src, i) => (
                    <div key={src} className="relative aspect-[4/3] overflow-hidden border border-rule">
                      <Image src={src} alt={`${prize.brand} ${prize.model} — photo ${i + 1}`} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {live ? (
            <section className="page field-ink">
              <div className="flex flex-wrap items-end justify-between gap-6 py-8">
                <div>
                  <MetaLabel>{`${competition.number} closes in`}</MetaLabel>
                  <div className="mt-3">
                    <Countdown to={competition.closesAt} size="lg" tone="lime" />
                  </div>
                </div>
                {competition.ticketsSold > 0 ? <MetaLabel className="text-ink">{competition.ticketsSold.toLocaleString("en-US")} tickets sold</MetaLabel> : null}
              </div>
            </section>
          ) : null}

          <section className="page border-b border-rule">
            <div className="grid-12 py-12">
              <div className="col-span-4 md:col-span-6 lg:col-span-5">
                <p className="meta text-ink">{`{03} Tickets`}</p>
                <div className="mt-4">
                  <BundlePicker priceCents={competition.ticketPriceCents} slug={live ? competition.slug : undefined} number={competition.number} />
                </div>
              </div>

              <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-5 lg:col-start-8 lg:mt-0">
                <p className="meta text-ink">{`{04} The details`}</p>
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
  );
}

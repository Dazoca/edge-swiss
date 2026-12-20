import { notFound } from "next/navigation";
import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button, TextLink } from "@/components/raster/Button";
import { ImageFrame } from "@/components/raster/ImageFrame";
import { VerticalType } from "@/components/raster/VerticalType";
import { BundlePicker } from "@/components/raster/BundlePicker";
import { Footer } from "@/components/raster/Footer";
import { listCompetitions, getPrize } from "@/lib/data";
import { rand, randShort } from "@/lib/utils";

export function generateStaticParams() {
  return listCompetitions().map((c) => ({ slug: c.prizeSlug }));
}

export default async function PrizePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prize = getPrize(slug);
  if (!prize) notFound();
  const competition = listCompetitions().find((c) => c.prizeSlug === slug);
  if (!competition) notFound();

  const live = competition.status === "live";
  const closes = new Date(competition.closesAt);

  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />

      <div className="grid grid-cols-[72px_1fr] md:grid-cols-[120px_1fr]">
        <div className="sticky top-0 hidden h-screen md:block">
          <VerticalType>{prize.brand}</VerticalType>
        </div>

        <main>
          <section className="page border-b border-rule">
            <div className="grid-12 pt-6 pb-10">
              <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
                <MetaLabel className="text-ink">{`{01} ${competition.number}`}</MetaLabel>
                <MetaLabel className={live ? "text-signal-ink" : undefined}>
                  {live ? "● Live now" : "Opens soon"}
                </MetaLabel>
              </div>

              <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
                <h1 className="h-xl">
                  {prize.model}
                  <span className="block text-ink-faint">{prize.brand}</span>
                </h1>

                <p className="lead mt-6 max-w-[48ch] text-ink-muted">{prize.description}</p>

                <div className="mt-8 flex items-end gap-8 border-t border-rule pt-5">
                  <div>
                    <MetaLabel>Prize value</MetaLabel>
                    <p className="tabular mt-1 font-display text-[44px] font-semibold leading-none tracking-[-0.04em]">
                      {randShort(prize.rrpCents)}
                    </p>
                  </div>
                  <div>
                    <MetaLabel>Cash alternative</MetaLabel>
                    <p className="tabular mt-1 font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-ink-muted">
                      {randShort(prize.cashAlternativeCents)}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <Button href={`/play/${competition.slug}`} variant="signal">
                    {live ? "Play Spot the Ball →" : "Preview the game →"}
                  </Button>
                  <TextLink href="/how-it-works">How judging works →</TextLink>
                </div>
              </div>

              <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-5 lg:mt-8">
                <ImageFrame
                  alt={`${prize.brand} ${prize.model}`}
                  ratio="portrait"
                  meta={{ left: "{02}", right: "4:5" }}
                  caption={`${prize.brand} ${prize.model} · ${randShort(prize.rrpCents)}`}
                />
              </div>
            </div>
          </section>

          <section className="page border-b border-rule">
            <div className="grid-12 py-12">
              <div className="col-span-4 md:col-span-6 lg:col-span-5">
                <p className="meta text-ink">{`{03} Tickets`}</p>
                <div className="mt-4">
                  <BundlePicker priceCents={competition.ticketPriceCents} />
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
                      { label: "Ticket limit", value: `${competition.maxPaidTicketsPerPerson} per person` },
                      { label: "Body type", value: prize.bodyType },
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

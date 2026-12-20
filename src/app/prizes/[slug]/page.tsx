import { notFound } from "next/navigation";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button, TextLink } from "@/components/raster/Button";
import { ImageFrame } from "@/components/raster/ImageFrame";
import { VerticalType } from "@/components/raster/VerticalType";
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

  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />
      <main>
        <div className="grid grid-cols-[64px_1fr] md:grid-cols-[96px_1fr]">
          <div className="hidden md:block">
            <VerticalType>{prize.brand}</VerticalType>
          </div>

          <div className="px-5 py-12 md:px-12">
            <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
              <MetaLabel className="text-ink">{`{01} ${competition.number}`}</MetaLabel>
              <MetaLabel>{live ? "Live now" : "Opens soon"}</MetaLabel>
            </div>

            <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <h1 className="font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
                  {prize.model}
                  <span className="block text-ink-faint">{prize.brand}</span>
                </h1>

                <p className="mt-6 max-w-[48ch] text-[20px] leading-7 text-ink-muted">
                  {prize.description}
                </p>

                <div className="mt-10 max-w-[420px]">
                  <SpecTable
                    rows={[
                      { label: "Ticket price", value: rand(competition.ticketPriceCents) },
                      { label: "Prize value", value: randShort(prize.rrpCents) },
                      { label: "Cash alternative", value: randShort(prize.cashAlternativeCents) },
                      { label: "Ticket limit", value: `${competition.maxPaidTicketsPerPerson} per person` },
                      { label: "Body type", value: prize.bodyType },
                      { label: "Closes", value: new Date(competition.closesAt).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" }) },
                    ]}
                  />
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Button href={`/play/${competition.slug}`} variant="signal">
                    {live ? "Play Spot the Ball →" : "Preview the game →"}
                  </Button>
                  <TextLink href="/how-it-works">How judging works →</TextLink>
                </div>
              </div>

              <div>
                <ImageFrame
                  alt={`${prize.brand} ${prize.model}`}
                  ratio="4 / 5"
                  caption={`{02} ${prize.brand} ${prize.model} · ${randShort(prize.rrpCents)}`}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

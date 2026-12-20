import { notFound } from "next/navigation";
import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpotTheBall } from "@/components/game/SpotTheBall";
import { Logo } from "@/components/raster/Logo";
import { Countdown } from "@/components/raster/Countdown";
import { listCompetitions, getCompetition, getPrize } from "@/lib/data";
import { rand, randShort } from "@/lib/utils";
import { PLAY } from "@/lib/copy";
import { Lines } from "@/components/motion/Lines";
import { Footer } from "@/components/raster/Footer";

export function generateStaticParams() {
  return listCompetitions().map((c) => ({ slug: c.slug }));
}

export default async function PlayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const competition = getCompetition(slug);
  if (!competition) notFound();
  const prize = getPrize(competition.prizeSlug);
  if (!prize) notFound();

  return (
    <div className="min-h-screen">
      <header className="page border-b-2 border-ink bg-frame text-on-frame">
        <div className="flex items-center justify-between py-3">
          <Link href="/" className="flex items-center gap-3">
            <Logo className="h-7 w-7" />
            <span className="whitespace-nowrap font-display text-[20px] font-semibold tracking-[-0.05em]">
              Edge Swiss
            </span>
          </Link>
          <div className="flex flex-wrap items-baseline justify-end gap-x-4 gap-y-1">
            <MetaLabel className="text-on-frame/70">{competition.number}</MetaLabel>
            <MetaLabel className="text-on-frame/70">
              {randShort(prize.rrpCents)} · {rand(competition.ticketPriceCents)} / ticket
            </MetaLabel>
          </div>
        </div>
      </header>

      <main className="page pt-6 pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <MetaLabel className="text-ink">{`{01} ${PLAY.label}`}</MetaLabel>
            <Lines
              as="h1"
              className="h-l mt-3"
              lines={[{ text: "Where was" }, { text: "the ball?", className: "text-signal" }]}
            />
          </div>
          <div>
            <MetaLabel className="text-ink">Closes</MetaLabel>
            <div className="mt-2">
              <Countdown to={competition.closesAt} />
            </div>
          </div>
        </div>

        <SpotTheBall
          competitionSlug={competition.slug}
          prizeName={`${prize.brand} ${prize.model}`}
          ticketPriceCents={competition.ticketPriceCents}
          cap={competition.maxPaidTicketsPerPerson}
          imageSrc={prize.image}
        />

        <p className="mt-8 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
          {PLAY.note}
        </p>
      </main>
      <Footer />
    </div>
  );
}

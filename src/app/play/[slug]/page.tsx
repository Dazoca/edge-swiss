import { notFound } from "next/navigation";
import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpotTheBall } from "@/components/game/SpotTheBall";
import { Logo } from "@/components/raster/Logo";
import { Countdown } from "@/components/raster/Countdown";
import { listCompetitions, getCompetition, getPrize } from "@/lib/data";
import { rand, randShort } from "@/lib/utils";
import { PLAY } from "@/lib/copy";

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
      <header className="border-b-2 border-ink bg-frame text-on-frame">
        <div className="flex items-center justify-between px-5 py-3 md:px-12">
          <Link href="/" className="flex items-center gap-3">
            <Logo className="h-7 w-7" />
            <span className="font-display text-[20px] font-semibold tracking-[-0.05em]">
              Edge Swiss
            </span>
          </Link>
          <div className="flex flex-wrap items-baseline gap-4">
            <MetaLabel className="text-on-frame/70">{competition.number}</MetaLabel>
            <MetaLabel className="text-on-frame/70">
              {randShort(prize.rrpCents)} · {rand(competition.ticketPriceCents)} / ticket
            </MetaLabel>
          </div>
        </div>
      </header>

      <main className="px-3 py-6 md:px-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <MetaLabel className="text-ink">{`{01} ${PLAY.label}`}</MetaLabel>
            <h1 className="mt-2 font-display text-[44px] font-medium leading-none tracking-[-0.03em] md:text-[72px]">
              {PLAY.title}
            </h1>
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
    </div>
  );
}

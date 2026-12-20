import { MetaLabel } from "./MetaLabel";
import { WINNER_TESTIMONIALS } from "@/lib/data/store";

/**
 * WinnerStrip — past winner testimonials with photo slot.
 *
 * CONTENT TODO (before launch):
 * 1. Get signed publicity consent from each winner.
 * 2. Take a handover photo: car keys, winner, Edge branding — outdoor, natural light.
 *    Recommended: landscape 3:2 or portrait 4:5, min 2000px wide, delivered as JPG.
 * 3. Set `photo` field in WINNER_TESTIMONIALS (src/lib/data/store.ts) to the public
 *    path e.g. "/winners/sibusiso-m.jpg".
 * 4. Update `name` from placeholder to first name + last initial once consent is confirmed.
 */
export function WinnerStrip() {
  const winners = WINNER_TESTIMONIALS;

  return (
    <section className="page border-b border-rule">
      <div className="grid-12 py-16">

        {/* Section header */}
        <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
          <MetaLabel className="text-ink">{`{06} Past winners`}</MetaLabel>
          <MetaLabel>{winners.length} testimonials</MetaLabel>
        </div>

        {/* Headline */}
        <h2 className="h-l col-span-4 mt-8 max-w-[16ch] md:col-span-6 lg:col-span-7">
          Real people.{" "}
          <span className="text-ink-faint">Real keys.</span>
        </h2>

        {/* Winner cards */}
        <div className="col-span-4 mt-10 grid gap-6 md:col-span-6 md:grid-cols-2 lg:col-span-12 lg:grid-cols-2">
          {winners.map((w) => (
            <article key={w.id} className="border-t-2 border-ink pt-6">
              <div className="flex gap-6">

                {/* Photo slot — 96×96 square, no border-radius (Raster rule) */}
                <div
                  className="rs-img rs-grain shrink-0"
                  style={{ width: 96, height: 96, aspectRatio: "1 / 1" }}
                  aria-label={`Photo of ${w.name}`}
                >
                  {w.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={w.photo}
                      alt={`${w.name} with their prize`}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center bg-paper-sunk"
                      aria-hidden
                    >
                      <svg width={32} height={32} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1} className="text-rule">
                        <circle cx={16} cy={12} r={5} />
                        <path d="M4 28c0-6.627 5.373-12 12-12s12 5.373 12 12" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Identity + result */}
                <div className="flex flex-col justify-between">
                  <div>
                    <MetaLabel className="text-ink">{w.name}</MetaLabel>
                    <MetaLabel className="mt-0.5">{w.location}</MetaLabel>
                  </div>
                  <div>
                    <MetaLabel>{w.competition}</MetaLabel>
                    <MetaLabel className="text-signal-ink mt-0.5">
                      {w.distancePx} px from the ball
                    </MetaLabel>
                  </div>
                </div>
              </div>

              {/* Quote */}
              <blockquote className="mt-5 border-l-2 border-rule pl-4">
                <p className="text-[17px] leading-[26px] text-ink-muted">
                  &ldquo;{w.quote}&rdquo;
                </p>
              </blockquote>

              {/* Prize */}
              <p className="mt-4 font-display text-[20px] font-medium leading-none tracking-[-0.02em] text-ink">
                {w.prize}
              </p>
            </article>
          ))}
        </div>

        {/* Handover gallery placeholder — replace with photo grid once assets exist */}
        <div className="col-span-4 mt-12 md:col-span-6 lg:col-span-12">
          <div className="border border-dashed border-rule p-8 text-center">
            <MetaLabel className="text-ink-faint">
              Winner photos coming · handover shoot scheduled post-N°041
            </MetaLabel>
          </div>
        </div>

      </div>
    </section>
  );
}

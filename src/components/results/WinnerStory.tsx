import { MetaLabel } from "@/components/raster/MetaLabel";
import { Lines } from "@/components/motion/Lines";
import { Button } from "@/components/raster/Button";
import { CountUp } from "@/components/motion/CountUp";
import type { PublicResult } from "@/lib/data/results";

/**
 * The winner page: who won, what they said, the photos and the handover video.
 * Editorial layout — the name and the prize headline first, then the story, then the
 * gallery, then the clip. Every block is optional: a result without photos or video
 * still reads properly.
 */
export function WinnerStory({ r }: { r: PublicResult }) {
  const s = r.story;
  if (!s) return null;
  const photos = s.photos.filter(Boolean);
  const [lead, ...rest] = photos;

  return (
    <>
      {/* ── The winner: name, town, prize ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 pb-10 pt-8">
          <p className="label col-span-4 text-ink md:col-span-6 lg:col-span-12">
            {r.number} · Winner
          </p>

          <div className="col-span-4 md:col-span-6 lg:col-span-8">
            <Lines
              as="h1"
              className="display-l mt-4"
              lines={[{ text: s.displayName || "The winner" }, { text: r.prizeName, className: "accent" }]}
            />
            <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.55] text-taupe">
              {[s.town && s.town, `Won on ${r.published}`, `${r.distancePx.toFixed(1)} px from the ball`].filter(Boolean).join(" · ")}
            </p>
          </div>

          <div className="col-span-4 mt-8 flex flex-col gap-2 border-t border-ink pt-3 md:col-span-6 lg:col-span-4 lg:mt-0">
            <MetaLabel>— Winning distance</MetaLabel>
            <span className="tabular font-display text-[clamp(56px,6vw,88px)] font-semibold leading-[0.85] tracking-[-0.05em]">
              <CountUp value={r.distancePx} decimals={1} delay={300} duration={1400} /> <span className="text-[36px] tracking-[-0.03em]">px</span>
            </span>
            <span className="text-[13px] leading-[18px] text-ink-muted">
              Straight-line distance from the winning pick to the judges&rsquo; position.
            </span>
          </div>
        </div>
      </section>

      {/* ── The story: headline + quote ── */}
      {s.headline || s.text ? (
        <section className="page">
          <div className="grid-12 py-16">
            <div className="col-span-4 md:col-span-6 lg:col-span-7">
              {s.headline ? (
                <h2 className="font-display text-[34px] font-medium leading-[1.02] tracking-[-0.03em] md:text-[44px]">
                  {s.headline}
                </h2>
              ) : null}
              {s.text ? (
                <blockquote className="mt-8 max-w-[62ch] whitespace-pre-line border-l-2 border-ink pl-5 text-[17px] leading-[1.65]">
                  {s.text}
                </blockquote>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* ── Gallery ── */}
      {lead ? (
        <section className="page border-b border-rule">
          <div className="grid-12 pb-16">
            <MetaLabel className="col-span-4 text-ink md:col-span-6 lg:col-span-12">
              {photos.length === 1 ? "The handover" : `${photos.length} photos`}
            </MetaLabel>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lead}
              alt={`${s.displayName} with the ${r.prizeName}`}
              className="edge-story-lead col-span-4 mt-6 w-full object-cover md:col-span-6 lg:col-span-12"
              style={{ aspectRatio: "3 / 2" }}
            />

            {rest.length ? (
              <ul className="col-span-4 mt-4 grid grid-cols-2 gap-4 md:col-span-6 lg:col-span-12 lg:grid-cols-3">
                {rest.map((src, i) => (
                  <li key={src}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${s.displayName} with the ${r.prizeName}, photo ${i + 2}`}
                      loading="lazy"
                      className="edge-story-photo w-full object-cover"
                      style={{ aspectRatio: "4 / 3" }}
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ── The handover video ── */}
      {r.video ? (
        <section className="page field-ink">
          <div className="grid-12 py-16">
            <MetaLabel className="col-span-4 md:col-span-6 lg:col-span-12">The handover</MetaLabel>
            <figure className="col-span-4 mt-6 md:col-span-6 lg:col-span-12">
              <video
                className="w-full"
                style={{ aspectRatio: "16 / 9" }}
                src={r.video.url}
                poster={r.video.poster}
                controls
                playsInline
                preload="metadata"
              />
              {r.video.caption ? (
                <figcaption className="mt-3 text-[13px] leading-[18px] text-[rgba(243,240,232,.6)]">
                  {r.video.caption}
                </figcaption>
              ) : null}
            </figure>
          </div>
        </section>
      ) : null}

      {/* ── Back to all winners ── */}
      <section className="page">
        <div className="grid-12 py-12">
          <div className="col-span-4 md:col-span-6 lg:col-span-12">
            <Button href="/winners" variant="ghost">← All winners</Button>
          </div>
        </div>
      </section>
    </>
  );
}

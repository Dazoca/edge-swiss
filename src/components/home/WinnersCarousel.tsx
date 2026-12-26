"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MetaLabel } from "@/components/raster/MetaLabel";
import type { PastWinner } from "@/lib/mock/past-winners";

const DELAY = 6000;

function fmt(d: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(d));
}

/**
 * Past winners — one featured winner at a time with the PRIZE as hero,
 * plus a thumbnail rail. Arrows, keyboard, swipe, autoplay (paused on
 * hover/focus/user pause/reduced motion).
 */
export function WinnersCarousel({ winners, label = "Past winners", bare = false }: { winners: PastWinner[]; label?: string; bare?: boolean }) {
  const n = winners.length;
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Deep link: /winners#<winner-id> focuses that winner.
  useEffect(() => {
    const pick = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const i = winners.findIndex((x) => x.id === id);
      if (i >= 0) { setIndex(i); setUserPaused(true); document.getElementById("past-winners")?.scrollIntoView({ block: "start" }); }
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, [winners]);

  const go = useCallback((i: number) => setIndex(((i % n) + n) % n), [n]);
  const playing = !hover && !userPaused && !reduced && n > 1;

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => go(index + 1), DELAY);
    return () => clearTimeout(id);
  }, [playing, index, go]);

  if (n === 0) return null;
  const w = winners[index];
  const pad = (k: number) => String(k).padStart(2, "0");
  const arrow = "inline-flex h-11 w-11 items-center justify-center text-[16px] text-ink transition-colors duration-200 hover:text-taupe";

  return (
    <section
      id="past-winners"
      className={`page edge-wf scroll-mt-20 border-b border-rule${bare ? " edge-wf--bare" : ""}`}
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
      }}
    >
      <div className="py-14 lg:py-20">
        <div className={`flex items-baseline justify-between border-b border-rule pb-2${bare ? " edge-wf__rail-top" : ""}`}>
          <MetaLabel>{label}</MetaLabel>
          <MetaLabel>{pad(index + 1)} / {pad(n)}</MetaLabel>
        </div>

        <div className={`mt-6 flex items-end justify-between gap-6${bare ? " edge-wf__head" : ""}`}>
          <h2 className="h-l max-w-[18ch]">Closest pick. <span className="accent">real prize.</span></h2>
          <div className="hidden shrink-0 gap-2 md:flex">
            <button type="button" className={arrow} onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? "Play winners" : "Pause winners"} aria-pressed={userPaused}>
              {userPaused ? "▶" : "❚❚"}
            </button>
            <button type="button" className={arrow} onClick={() => go(index - 1)} aria-label="Previous winner">←</button>
            <button type="button" className={arrow} onClick={() => go(index + 1)} aria-label="Next winner">→</button>
          </div>
        </div>

        {/* Featured slide */}
        <div
          className="mt-8 touch-pan-y"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current == null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
          }}
        >
          <article
            key={w.id}
            className="edge-wf__slide grid gap-0 border border-rule lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${n}: ${w.name} won ${w.prize}`}
          >
            <figure className="edge-wf__media relative m-0 aspect-[4/3] overflow-hidden bg-paper-sunk sm:aspect-[16/10] lg:aspect-auto lg:min-h-[520px]">
              {w.prizeImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={w.prizeImage} alt={w.prize} className="edge-wf__img absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="field-lilac absolute inset-0 bg-paper" aria-hidden="true">
                  <span className="absolute -bottom-[0.18em] -left-[0.04em] whitespace-nowrap font-display text-[clamp(120px,22vw,360px)] font-semibold leading-none tracking-[-0.07em] text-ink-faint">{w.prizeWord}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" aria-hidden="true" />
              <span className="label absolute left-3 top-3 bg-bone px-2 py-1 !text-ink">Won · {w.competition}</span>
              <figcaption className="absolute inset-x-0 bottom-0 p-5 lg:p-8">
                <p className="meta text-[#f2f1ed]/70">The prize</p>
                <p className="edge-wf__word mt-2 font-display text-[clamp(52px,9vw,140px)] font-semibold leading-[0.86] tracking-[-0.06em] text-[#f2f1ed]">
                  {w.prizeWord}
                </p>
                <p className="mt-3 text-[15px] text-[#f2f1ed]/80">{w.prize}</p>
              </figcaption>
            </figure>

            <div className="flex flex-col justify-between gap-10 p-5 lg:p-8">
              <div>
                <MetaLabel>Winner</MetaLabel>
                <p className="mt-3 font-display text-[clamp(36px,4.4vw,64px)] font-semibold leading-[0.95] tracking-[-0.04em]">{w.name}</p>
                <p className="mt-2 text-[17px] text-ink-muted">{w.town}</p>
              </div>

              <div>
                <MetaLabel>Won with a pick</MetaLabel>
                <p className="tabular mt-2 font-display text-[clamp(72px,9vw,132px)] font-semibold leading-[0.82] tracking-[-0.07em] text-ink">
                  {w.distancePx.toFixed(1)}<span className="ml-2 text-[0.3em] tracking-[-0.02em] text-ink-muted">px</span>
                </p>
                <p className="meta mt-3 text-ink-muted">from the judged ball</p>
              </div>

              <dl className="meta grid grid-cols-3 gap-4 border-t border-rule pt-4">
                <div><dt className="text-ink-faint">Comp</dt><dd className="mt-1 text-ink">{w.competition}</dd></div>
                <div><dt className="text-ink-faint">Date</dt><dd className="mt-1 text-ink">{fmt(w.date)}</dd></div>
                <div><dt className="text-ink-faint">Ticket</dt><dd className="mt-1 break-all text-ink">{w.ticket}</dd></div>
              </dl>
            </div>
          </article>
        </div>

        {/* Progress + mobile controls */}
        <div className="mt-4 flex items-center gap-3">
          <div className="relative h-[3px] flex-1 bg-rule" aria-hidden="true">
            <span key={`${index}-${playing}`} className={`absolute inset-y-0 left-0 bg-cobalt ${playing ? "edge-wf__bar" : ""}`} style={playing ? { animationDuration: `${DELAY}ms` } : { width: `${((index + 1) / n) * 100}%` }} />
          </div>
          <div className="flex gap-2 md:hidden">
            <button type="button" className={arrow} onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? "Play winners" : "Pause winners"} aria-pressed={userPaused}>{userPaused ? "▶" : "❚❚"}</button>
            <button type="button" className={arrow} onClick={() => go(index - 1)} aria-label="Previous winner">←</button>
            <button type="button" className={arrow} onClick={() => go(index + 1)} aria-label="Next winner">→</button>
          </div>
        </div>

        {/* Rail */}
        <ul className="edge-wcar mt-6 flex snap-x gap-3 overflow-x-auto pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible" aria-label="All winners">
          {winners.map((x, i) => (
            <li key={x.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === index ? "true" : undefined}
                aria-label={`${x.name}, ${x.prize}`}
                className={`group block w-full border-t-2 pt-3 text-left transition-colors ${i === index ? "border-cobalt" : "border-rule hover:border-ink"}`}
              >
                <span className={`relative block aspect-[4/3] overflow-hidden bg-paper-sunk transition-opacity ${i === index ? "opacity-100" : "opacity-50 group-hover:opacity-90"}`}>
                  {x.prizeImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={x.prizeImage} alt={`${x.prize} prize`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <span className="field-lilac absolute inset-0 flex items-end bg-paper p-2 font-display text-[22px] font-semibold leading-none tracking-[-0.04em] text-ink">{x.prizeWord}</span>
                  )}
                </span>
                <span className="meta mt-2 flex justify-between gap-2 text-ink-muted"><span>{x.competition}</span><span className="text-ink">{x.distancePx.toFixed(1)} px</span></span>
                <span className="mt-1 block truncate text-[15px] font-medium text-ink">{x.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="sr-only" aria-live="polite">{`Winner ${index + 1} of ${n}: ${w.name}, ${w.town}, won ${w.prize}`}</p>
      </div>
    </section>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MetaLabel } from "@/components/raster/MetaLabel";
import type { PastWinner } from "@/lib/mock/past-winners";

const TONES = ["field-cobalt", "field-lilac", "field-lime", "field-ink", "field-signal"];

function initials(name: string) {
  return name.split(/\s+/).map((p) => p[0]).join("").replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
}
function fmt(d: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(d));
}

/** Past winners carousel. Scroll-snap track (native swipe on touch), arrows on desktop, autoplay paused on hover/focus/reduced motion. */
export function WinnersCarousel({ winners, label = "Past winners" }: { winners: PastWinner[]; label?: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = winners.length;

  const go = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + n) % n;
    const slide = el.children[next] as HTMLElement | undefined;
    if (slide) el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: "smooth" });
  }, [n]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const w = (el.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1;
      setIndex(Math.round(el.scrollLeft / (w + 24)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (paused || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const el = track.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      go(atEnd ? 0 : index + 1);
    }, 5000);
    return () => clearInterval(id);
  }, [paused, index, n, go]);

  const arrow = "edge-press hidden h-11 w-11 items-center justify-center border border-ink text-[18px] transition-colors hover:bg-ink hover:text-paper md:inline-flex";

  return (
    <section
      className="page border-b border-rule"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="py-16 lg:py-20">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <MetaLabel className="text-ink">{`{W} ${label}`}</MetaLabel>
          <MetaLabel>{n} recent winners</MetaLabel>
        </div>
        <div className="mt-8 flex items-end justify-between gap-6">
          <h2 className="h-l max-w-[18ch]">Closest pick. <span className="text-ink-faint">Real prize.</span></h2>
          <div className="flex shrink-0 gap-2">
            <button type="button" className={arrow} onClick={() => go(index - 1)} aria-label="Previous winner">←</button>
            <button type="button" className={arrow} onClick={() => go(index + 1)} aria-label="Next winner">→</button>
          </div>
        </div>

        <ul
          ref={track}
          className="edge-wcar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2"
          tabIndex={0}
          aria-label="Winners, scroll horizontally"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
          }}
        >
          {winners.map((w, i) => (
            <li
              key={w.id}
              className="w-[84%] shrink-0 snap-start sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
            >
              <article className="flex h-full flex-col border-t-2 border-ink pt-5">
                <div className="flex items-start gap-5">
                  <div className={`${TONES[i % TONES.length]} flex aspect-square w-24 shrink-0 items-center justify-center bg-paper text-ink`} aria-hidden="true">
                    {w.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={w.photo} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-display text-[34px] font-semibold leading-none tracking-[-0.04em]">{initials(w.name)}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-[26px] font-semibold leading-[1.05] tracking-[-0.03em]">{w.name}</p>
                    <p className="mt-1 text-[15px] text-ink-muted">{w.town}</p>
                  </div>
                </div>
                <dl className="meta mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-rule pt-4">
                  <dt className="text-ink-muted">Won</dt><dd className="text-right text-ink">{w.prize}</dd>
                  <dt className="text-ink-muted">Competition</dt><dd className="text-right text-ink">{w.competition}</dd>
                  <dt className="text-ink-muted">Date</dt><dd className="text-right text-ink">{fmt(w.date)}</dd>
                </dl>
              </article>
            </li>
          ))}
        </ul>
        <p className="sr-only" aria-live="polite">{`Showing winner ${Math.min(index + 1, n)} of ${n}`}</p>
        <div className="mt-6 flex gap-2" aria-hidden="true">
          {winners.map((w, i) => (
            <span key={w.id} className={`h-[3px] flex-1 transition-colors ${i === index ? "bg-ink" : "bg-rule"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

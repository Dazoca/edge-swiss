"use client";

import { useEffect, useRef } from "react";
import { HeroVideo } from "./HeroVideo";

/**
 * The hero as a scroll-driven reveal, in the manner of a studio site's cover:
 *
 *  1. The headline sits at the top of the page, its letters FILLED with the hero film
 *     (`background-clip: text` over a video poster / the live video layer).
 *  2. As you scroll, the headline stays put while the media panel below rises over it.
 *     The headline is clipped from the bottom (clip-path: inset) in step with scroll
 *     progress, so it looks like the film is wiping the type away.
 *  3. The panel expands to the full viewport, then the next section takes over normally.
 *
 * Everything is driven by one rAF-throttled scroll read (no scroll-jacking, no pinned
 * body height tricks): the section is tall, the type is sticky, and progress is the
 * ratio of how far the section has been scrolled. Reduced motion shows the resting state.
 */
export function HeroReveal({
  word,
  film,
  poster,
  caption,
  children,
}: {
  /** The giant word that is masked away by the film. */
  word: string;
  film: string;
  poster: string;
  caption?: React.ReactNode;
  /** Content that rides on the film panel (countdown, CTAs, lead). */
  children?: React.ReactNode;
}) {
  const section = useRef<HTMLDivElement>(null);
  const type = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = section.current, t = type.current, p = panel.current;
    if (!s || !t || !p) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      t.style.clipPath = "inset(0 0 0 0)";
      p.style.transform = "none";
      return;
    }
    let raf = 0;
    const baseH = t.offsetHeight;
    const frame = () => {
      raf = 0;
      const r = s.getBoundingClientRect();
      // progress: 0 at the top of the section, 1 once it has scrolled its own height
      const span = s.offsetHeight - window.innerHeight;
      const raw = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      // the type is wiped away over the first 55% of the scroll, then gone. Its own box
      // collapses with the clip so the film below rises to meet the viewport top.
      const stamp = Math.min(1, raw / 0.55);
      t.style.height = `${((1 - stamp) * baseH).toFixed(1)}px`;
      t.style.clipPath = `inset(0 0 ${(stamp * 100).toFixed(2)}% 0)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={section} className="edge-reveal-hero relative" style={{ height: "170vh", ["--hero-film" as string]: `url(${poster})` }}>
      {/* The masked type: sticky so it stays put while the film climbs over it. */}
      <div className="edge-reveal-hero__pin sticky top-0">
        <h1 ref={type} className="edge-reveal-hero__type" aria-label={word}>
          <span aria-hidden="true">{word}</span>
        </h1>
        {/* The film sits directly under the type, so the word is cut off by a hard edge. */}
        <div ref={panel} className="edge-reveal-hero__panel">
          <HeroVideo src={film} poster={poster} className="edge-reveal-hero__video" />
          <div className="edge-reveal-hero__body">{children}</div>
          {caption ? <div className="edge-reveal-hero__caption">{caption}</div> : null}
        </div>
      </div>
    </section>
  );
}

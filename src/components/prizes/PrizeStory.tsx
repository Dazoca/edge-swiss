"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { storyParts } from "@/lib/story";
import type { World } from "@/lib/worlds";
import { usePhotoViewer } from "./PhotoViewer";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };

/**
 * Read about the prize and see every photo. On a computer the photo and the words share the
 * screen: scrolling opens each next photo out of a ball and lights up its sentences. On a phone
 * each photo is followed by its own words. With reduced motion the photos simply follow one another.
 */
export function PrizeStory({ photos, about, name, world }: { photos: string[]; about: string; name: string; world: World }) {
  const { open } = usePhotoViewer();
  const root = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), shots = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const n = photos.length, parts = storyParts(about, n);
  const lit = parts.slice(0, at + 1).reduce((l, p, i) => (p ? i : l), 0);

  useEffect(() => {
    const el = root.current, p = pin.current, box = shots.current;
    if (!el || !p || !box || n < 2) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)"), wide = window.matchMedia("(min-width: 900px)"), each = Array.from(box.children) as HTMLElement[];
    let raf = 0;
    const draw = () => {
      raf = 0;
      if (still.matches || !wide.matches) { each.forEach((e) => { e.style.clipPath = ""; e.style.visibility = ""; }); return; }
      const top = parseFloat(getComputedStyle(p).top) || 0, pos = clamp((top - el.getBoundingClientRect().top) / Math.max(1, el.offsetHeight - p.offsetHeight)) * (n - 1);
      const full = Math.hypot(box.clientWidth, box.clientHeight) / 2 + 4;
      let now = 0;
      each.forEach((e, i) => {
        if (!i) return;
        const t = ease((pos - (i - 1) - 0.18) / 0.64);
        e.style.clipPath = t >= 1 ? "none" : `circle(${(t * full).toFixed(1)}px at 50% 50%)`;
        e.style.visibility = t > 0 ? "visible" : "hidden";
        if (t > 0.45) now = i;
      });
      setAt(now);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); cancelAnimationFrame(raf); };
  }, [n]);

  const goTo = (i: number) => {
    const el = root.current, p = pin.current;
    if (!el || !p) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { shots.current?.children[i]?.scrollIntoView({ block: "center" }); return; }
    const top = parseFloat(getComputedStyle(p).top) || 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - top + (el.offsetHeight - p.offsetHeight) * (i / (n - 1)), behavior: "smooth" });
  };
  const shot = (src: string, i: number, sizes: string) => (
    <button key={src} type="button" className="ps-shot" onClick={(e) => open(i, e.clientX, e.clientY)} aria-label={n > 1 ? `Photo ${i + 1} of ${n}. Open full screen` : "Open the photo full screen"}>
      <Image src={src} alt={`${name}, photo ${i + 1}`} fill sizes={sizes} />
    </button>
  );
  const size = about.length < 130 ? "s" : about.length < 330 ? "m" : about.length < 620 ? "l" : "xl";

  return (
    <section ref={root} id="about" className="ps" data-world={world} data-photos={n} aria-label="About this prize" style={{ ["--n" as string]: n > 4 ? 1 + (n - 1) * 0.8 : Math.max(1, n * 1.05) }}>
      <div ref={pin} className="ps-pin">
        {n ? <div ref={shots} className="ps-shots">{photos.map((p, i) => shot(p, i, "57vw"))}</div> : null}
        <div className="ps-txt">
          <p className="ps-say" data-size={size}>{parts.map((t, i) => (t ? <span key={i} data-off={n > 1 && i !== lit ? "" : undefined}>{t} </span> : null))}</p>
          {n ? (
            <div className="ps-dots">
              {n > 1 ? photos.map((p, i) => <button key={p} type="button" aria-label={`Show photo ${i + 1}`} aria-current={i === at} onClick={() => goTo(i)}><i /></button>) : null}
              <button type="button" className="ps-see" onClick={(e) => open(at, e.clientX, e.clientY)}>Open full screen</button>
            </div>
          ) : null}
        </div>
      </div>
      <div className="ps-pairs">
        {n ? photos.map((p, i) => (
          <div key={p} className="ps-pair" data-n={n > 1 ? `${i + 1} of ${n}` : undefined}>{shot(p, i, "100vw")}{parts[i] ? <p>{parts[i]}</p> : null}</div>
        )) : <div className="ps-pair"><p>{about}</p></div>}
      </div>
    </section>
  );
}

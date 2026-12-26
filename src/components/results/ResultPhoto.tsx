"use client";

import { useEffect, useRef, useState } from "react";
import { CountUp } from "@/components/motion/CountUp";
import { Crop } from "@/components/graphics/Crop";
import { toPercent } from "@/lib/stb/coords";

type Pt = { x: number; y: number };

/** Dark photo band for a published result: judges' position, winning pick, optional own pick, and an 8× detail. */
export function ResultPhoto({
  judges,
  winner,
  mine,
  ticket,
  distance,
  mineDistance,
  caption,
  hash,
  width = 3200,
  height = 2133,
  imageSrc,
}: {
  judges: Pt;
  winner: Pt;
  mine?: Pt;
  ticket: string;
  distance: number;
  mineDistance?: string;
  caption: string;
  hash: string;
  width?: number;
  height?: number;
  /** Real game image (ball removed). Fixtures have none and use a placeholder with a visual offset. */
  imageSrc?: string | null;
}) {
  const real = !!imageSrc;
  const [show, setShow] = useState(false);
  const [play, setPlay] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!frame.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setPlay(true), { threshold: 0.45 });
    io.observe(frame.current);
    return () => io.disconnect();
  }, []);

  const replay = () => {
    setPlay(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setPlay(true)));
  };
  const pos = (p: Pt) => toPercent(p, { width, height });
  const key = "flex items-center gap-2";

  return (
    <section className="page field-ink flex flex-col gap-4 pb-8 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="meta flex flex-wrap gap-x-6 gap-y-2">
          <span className={key}><span aria-hidden="true" className="h-2 w-2 bg-lime" />Judges&rsquo; position</span>
          <span className={key}><span aria-hidden="true" className="h-2 w-2 bg-[#f2f1ed]" />Winning pick</span>
          {show && mine ? <span className={key}><span aria-hidden="true" className="h-2 w-2 border border-[#f2f1ed]" />Sample pick · {mineDistance}</span> : null}
        </div>
        <div className="flex gap-2">
        <button type="button" onClick={replay} className="meta edge-press min-h-[44px] border border-[#55544f] px-6 text-[#a3a29d] transition-colors hover:border-[#f2f1ed] hover:text-[#f2f1ed]">
          Replay ↺
        </button>
        {mine ? <button
          type="button"
          aria-pressed={show}
          onClick={() => setShow((s) => !s)}
          className={`meta edge-press min-h-[44px] border border-[#f2f1ed] px-6 transition-colors ${show ? "bg-[#f2f1ed] text-[#0a0a0a]" : "text-[#f2f1ed]"}`}
        >
          {show ? "Hide my pick" : "Show my pick"}
        </button> : null}
        </div>
      </div>

      <div ref={frame} data-play={play} data-reg={`${width} × ${height} px`} className="edge-reveal edge-reg relative w-full overflow-hidden bg-[#272727]" style={{ aspectRatio: `${width} / ${height}` }}>
        <span aria-hidden="true" className="edge-reveal__scan" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {real ? <img src={imageSrc!} alt={`Spot the Ball photo with the ball removed, showing the judges' position and the winning pick. ${caption}`} className="absolute inset-0 h-full w-full object-cover" /> : <Crop />}
        <svg data-rv="mline" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <line
            x1={`${(judges.x / width) * 100}%`}
            y1={`${(judges.y / height) * 100}%`}
            x2={real ? pos(winner).left : `${(judges.x / width) * 100 + 1.2}%`}
            y2={real ? pos(winner).top : `${(judges.y / height) * 100 + 2.3}%`}
            stroke="#f2f1ed"
            strokeWidth="1"
            pathLength={1}
          />
        </svg>
        <span className="meta absolute left-4 top-4 text-[#a3a29d]">{real ? "Game image · ball removed" : "Match photo · ball restored"}</span>

        <div aria-hidden="true" className="absolute h-0 w-0" style={pos(judges)}>
          <span data-rv="x" className="absolute -left-6 top-0 h-px w-[49px] bg-lime" />
          <span data-rv="y" className="absolute -top-6 left-0 h-[49px] w-px bg-lime" />
          <span data-rv="dot" className="absolute -left-[3px] -top-[3px] h-[7px] w-[7px] bg-lime" />
          <span data-rv="ring" className="absolute -left-[14px] -top-[14px] h-[29px] w-[29px] rounded-full border border-lime" />
          <span data-rv="fade" style={{ ["--d" as string]: "900ms" }} className="meta absolute -top-7 right-3 whitespace-nowrap text-lime sm:left-3 sm:right-auto">Judges · X {judges.x} / Y {judges.y}</span>
        </div>
        <div aria-hidden="true" data-rv="drop" className="absolute h-0 w-0" style={real ? pos(winner) : { left: `calc(${pos(winner).left} + 1.2%)`, top: `calc(${pos(winner).top} + 2.3%)` }}>
          <span className="absolute -left-3 top-0 h-px w-[25px] bg-[#f2f1ed]" />
          <span className="absolute -top-3 left-0 h-[25px] w-px bg-[#f2f1ed]" />
          <span className="absolute -left-[2px] -top-[2px] h-[5px] w-[5px] bg-[#f2f1ed]" />
          <span className="meta absolute left-3 top-[10px] whitespace-nowrap">{ticket} · Won</span>
        </div>
        {show && mine ? (
          <div aria-hidden="true" className="absolute h-0 w-0" style={pos(mine)}>
            <span className="absolute -left-3 top-0 h-px w-[25px] bg-[#f2f1ed]" />
            <span className="absolute -top-3 left-0 h-[25px] w-px bg-[#f2f1ed]" />
            <span className="absolute -left-[7px] -top-[7px] h-[13px] w-[13px] border border-[#f2f1ed]" />
            <span className="meta absolute right-[14px] top-[10px] whitespace-nowrap">Sample pick</span>
          </div>
        ) : null}

        <div
          role="img"
          aria-label="Detail at 8 times zoom: the winning pick beside the judges' position"
          data-rv="fade"
          style={{ ["--d" as string]: "1900ms" }}
          className="absolute right-4 top-4 hidden aspect-square w-[min(280px,42%)] border border-[#f2f1ed] bg-black sm:block"
        >
          <span className="meta absolute left-3 top-3 text-[#a3a29d]">Detail · 8×</span>
          <svg data-rv="measure" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <line x1="34%" y1="38%" x2="68%" y2="66%" stroke="#a3a29d" strokeWidth="1" strokeDasharray="4 4" />
          </svg>
          <span className="absolute h-[11px] w-[11px] bg-lime" style={{ left: "calc(34% - 5px)", top: "calc(38% - 5px)" }} />
          <span className="absolute h-[9px] w-[9px] bg-[#f2f1ed]" style={{ left: "calc(68% - 4px)", top: "calc(66% - 4px)" }} />
          <span className="meta absolute left-3 top-[24%] text-lime">Judges</span>
          <span className="meta absolute right-3 top-[72%]">Winner</span>
          <span className="meta tabular edge-windist-detail absolute bottom-3 left-3">Distance <CountUp value={distance} decimals={1} play={play} delay={2300} duration={1100} downFrom={Math.max(distance * 12, 120)} /> px</span>
        </div>
      </div>

      <div className="meta flex flex-wrap justify-between gap-x-6 gap-y-2 text-[#a3a29d]">
        <span>{caption}</span>
        <span className="break-all">Image SHA-256 {hash} · recorded before opening</span>
      </div>
    </section>
  );
}

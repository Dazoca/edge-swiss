"use client";

import { useRef, type ReactNode } from "react";
import { tick } from "@/lib/sound";

/** Hero section with a full-width crosshair that follows the pointer and reads out image coordinates. */
export function HeroCrosshair({
  children,
  className = "",
  imageWidth = 3200,
  imageHeight = 2133,
}: {
  children: ReactNode;
  className?: string;
  imageWidth?: number;
  imageHeight?: number;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLSpanElement>(null);
  const h = useRef<HTMLSpanElement>(null);
  const node = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  const lock = useRef<HTMLSpanElement>(null);
  const last = useRef<Element | null>(null);

  const p4 = (n: number) => String(n).padStart(4, "0");

  return (
    <section
      data-xh-zone
      className={`relative overflow-hidden ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = Math.round(e.clientX - r.left);
        const y = Math.round(e.clientY - r.top);
        const hit = (e.target as Element).closest?.<HTMLElement>("[data-xh]") ?? null;
        const hr = hit?.getBoundingClientRect();
        cancelAnimationFrame(raf.current);
        raf.current = requestAnimationFrame(() => {
          if (!layer.current || !v.current || !h.current || !node.current || !label.current) return;
          layer.current.dataset.on = "true";
          v.current.style.transform = `translate3d(${x}px,0,0)`;
          h.current.style.transform = `translate3d(0,${y}px,0)`;
          node.current.style.transform = `translate3d(${x - 4}px,${y - 4}px,0)`;
          if (hit !== last.current) {
            last.current = hit;
            if (hit) {
              tick("snap");
              const flick = [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }];
              lock.current?.animate(flick, { duration: 240 });
              label.current.animate(flick, { duration: 240 });
            }
          }
          if (lock.current) {
            lock.current.dataset.on = hr ? "true" : "false";
            if (hr) {
              lock.current.style.transform = `translate3d(${hr.left - r.left - 6}px,${hr.top - r.top - 6}px,0)`;
              lock.current.style.width = `${hr.width + 12}px`;
              lock.current.style.height = `${hr.height + 12}px`;
            }
          }
          layer.current.dataset.lock = hr ? "true" : "false";
          const lx = x > r.width - 240 ? x - 12 - label.current.offsetWidth : x + 12;
          const ly = y < 40 ? y + 12 : y - 32;
          label.current.style.transform = `translate3d(${lx}px,${ly}px,0)`;
          label.current.textContent = hit?.dataset.xh ?? `X ${p4(Math.round((x / r.width) * imageWidth))} / Y ${p4(Math.round((y / r.height) * imageHeight))}`;
        });
      }}
      onPointerLeave={() => {
        cancelAnimationFrame(raf.current);
        if (layer.current) layer.current.dataset.on = "false";
        last.current = null;
      }}
    >
      {children}
      <div ref={layer} className="edge-xh" aria-hidden="true" data-on="false">
        <span ref={v} className="edge-xh__v" />
        <span ref={h} className="edge-xh__h" />
        <span ref={node} className="edge-xh__node" />
        <span ref={lock} className="edge-xh__lock" data-on="false"><i /><i /><i /><i /></span>
        <span ref={label} className="edge-xh__label meta" />
      </div>
    </section>
  );
}

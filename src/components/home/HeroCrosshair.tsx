"use client";

import { useRef, type ReactNode } from "react";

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

  const p4 = (n: number) => String(n).padStart(4, "0");

  return (
    <section
      className={`relative overflow-hidden ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = Math.round(e.clientX - r.left);
        const y = Math.round(e.clientY - r.top);
        cancelAnimationFrame(raf.current);
        raf.current = requestAnimationFrame(() => {
          if (!layer.current || !v.current || !h.current || !node.current || !label.current) return;
          layer.current.dataset.on = "true";
          v.current.style.transform = `translate3d(${x}px,0,0)`;
          h.current.style.transform = `translate3d(0,${y}px,0)`;
          node.current.style.transform = `translate3d(${x - 4}px,${y - 4}px,0)`;
          const lx = x > r.width - 180 ? x - 150 : x + 12;
          const ly = y < 40 ? y + 12 : y - 32;
          label.current.style.transform = `translate3d(${lx}px,${ly}px,0)`;
          label.current.textContent = `X ${p4(Math.round((x / r.width) * imageWidth))} / Y ${p4(Math.round((y / r.height) * imageHeight))}`;
        });
      }}
      onPointerLeave={() => {
        cancelAnimationFrame(raf.current);
        if (layer.current) layer.current.dataset.on = "false";
      }}
    >
      {children}
      <div ref={layer} className="edge-xh" aria-hidden="true" data-on="false">
        <span ref={v} className="edge-xh__v" />
        <span ref={h} className="edge-xh__h" />
        <span ref={node} className="edge-xh__node" />
        <span ref={label} className="edge-xh__label meta" />
      </div>
    </section>
  );
}

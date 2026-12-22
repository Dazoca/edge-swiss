"use client";

import { useEffect, useState } from "react";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

function Digits({ n }: { n: number }) {
  return (
    <>
      {String(n).padStart(2, "0").split("").map((d, i) => (
        <span key={i} className="edge-roll"><span key={d}>{d}</span></span>
      ))}
    </>
  );
}

export function Countdown({
  to,
  tone = "ink",
  size = "md",
  variant = "plain",
}: {
  to: string;
  tone?: "ink" | "lime";
  size?: "md" | "lg";
  /** "rule": four ruled cells with the label under each number. */
  variant?: "plain" | "rule";
}) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = now === null ? target - Date.now() : target - now;
  const p = parts(remaining);
  const lastHour = now !== null && remaining > 0 && remaining < 3600000;
  const urgency = now === null || remaining <= 0 ? "calm" : remaining < 86400000 ? "now" : remaining < 7 * 86400000 ? "soon" : "calm";
  const cells = [
    { label: "Days", value: p.days },
    { label: "Hours", value: p.hours },
    { label: "Minutes", value: p.minutes },
    { label: "Seconds", value: p.seconds },
  ];

  if (variant === "rule") {
    return (
      <div role="timer" data-urgency={urgency} className="edge-cd flex border-b border-rule border-t-4 border-t-heat">
        {cells.map((cell, i) => (
          <div key={cell.label} className={`flex flex-1 flex-col gap-1 py-3 ${i ? "border-l border-rule pl-4" : ""}`}>
            <span className={`font-display text-[clamp(44px,5.4vw,72px)] font-semibold leading-[0.94] tabular-nums tracking-[-0.04em] ${i === 3 ? "" : ""}`}>
              {now === null ? "—" : <Digits n={cell.value} />}
            </span>
            <span className="meta text-ink-muted">{cell.label.replace("Minutes", "Min").replace("Seconds", "Sec")}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div role="timer" data-urgency={urgency} className={`edge-cd edge-cd--plain flex gap-4${tone === "lime" ? " edge-cd--lime" : ""}`}>
      {cells.map((cell, i) => (
        <div key={cell.label}>
          <p
            className={`font-mono text-[10px] uppercase tracking-[0.04em] ${
              tone === "lime" ? "text-on-frame/60" : "text-ink-muted"
            }`}
          >
            {cell.label}
          </p>
          <p
            className={`font-display font-semibold leading-none tabular-nums tracking-[-0.04em] ${
              size === "lg" ? "text-[44px] md:text-[72px]" : "text-[28px]"
            } ${tone === "lime" ? "text-on-frame" : "text-ink"}`}
          >
            {now === null ? "—" : <Digits n={cell.value} />}
          </p>
        </div>
      ))}
    </div>
  );
}

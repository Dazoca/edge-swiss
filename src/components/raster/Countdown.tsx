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
  tone?: "ink" | "lime" | "persimmon";
  size?: "md" | "lg" | "sm";
  /** "rule": four ruled cells with the label under each number. */
  variant?: "plain" | "rule" | "blocks";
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
  const cells = [
    { label: "Days", value: p.days },
    { label: "Hours", value: p.hours },
    { label: "Minutes", value: p.minutes },
    { label: "Seconds", value: p.seconds },
  ];

  if (variant === "blocks") {
    // design.md v2: four numeral blocks, Display M, small label beneath. Calm until the last hour.
    return (
      <div role="timer" aria-label={`Closes in ${p.days} days, ${p.hours} hours, ${p.minutes} minutes`} className={`grid grid-cols-4 gap-2 ${lastHour ? "edge-countdown--urgent" : ""}`}>
        {cells.map((cell, i) => (
          <div key={cell.label} className="flex flex-col items-start border-t border-rule pt-3">
            <span
              className="tabular font-display text-[40px] font-medium leading-none tracking-[-0.04em] md:text-[48px]"
              style={{ color: lastHour && i >= 2 ? "var(--persimmon)" : "var(--ink)" }}
              aria-hidden
            >
              {now === null ? "––" : String(cell.value).padStart(2, "0")}
            </span>
            <span className="label mt-2" aria-hidden>{cell.label.replace("Minutes", "Mins").replace("Seconds", "Secs")}</span>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "rule") {
    return (
      <div role="timer" className={`flex border-b border-rule border-t-4 border-t-heat ${lastHour ? "edge-countdown--urgent" : ""}`}>
        {cells.map((cell, i) => (
          <div key={cell.label} className={`flex flex-1 flex-col gap-1 py-3 ${i ? "border-l border-rule pl-4" : ""}`}>
            <span className={`whitespace-nowrap font-display font-semibold leading-[0.94] tabular-nums tracking-[-0.04em] ${size === "lg" ? "text-[clamp(34px,5.4vw,74px)]" : "text-[clamp(28px,3.6vw,60px)]"} ${i === 3 ? "" : ""}`}>
              {now === null ? "—" : <Digits n={cell.value} />}
            </span>
            <span className="meta text-ink-muted">{cell.label.replace("Minutes", "Min").replace("Seconds", "Sec")}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-4">
      {cells.map((cell, i) => (
        <div key={cell.label}>
          <p
            className={`font-mono text-[10px] uppercase tracking-[0.04em] ${
              tone === "lime" ? "text-on-frame/60" : tone === "persimmon" ? "text-taupe" : "text-ink-muted"
            }`}
          >
            {cell.label}
          </p>
          <p
            className={`font-display font-semibold leading-none tabular-nums tracking-[-0.04em] ${
              size === "lg" ? "text-[44px] md:text-[72px]" : "text-[28px]"
            } ${tone === "lime" ? "text-on-frame" : tone === "persimmon" ? "text-persimmon" : "text-ink"}`}
          >
            {now === null ? "—" : <Digits n={cell.value} />}
          </p>
        </div>
      ))}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";

/**
 * Playground console: a small quick-eye reaction drill (press when the ball turns yellow).
 * Keyboard accessible, haptic where available, no stakes, no picks, no basket ties.
 */
export function ManaGameControl() {
  const [phase, setPhase] = useState<"idle" | "wait" | "go" | "done">("idle");
  const [ms, setMs] = useState<number | null>(null);
  const [trials, setTrials] = useState(0);
  const t0 = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const btn = useRef<HTMLButtonElement>(null);

  const buzz = (ms: number) => {
    try {
      navigator.vibrate?.(ms);
    } catch {
      /* haptics are optional */
    }
  };

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const start = () => {
    clear();
    setPhase("wait");
    setMs(null);
    timer.current = setTimeout(
      () => {
        t0.current = performance.now();
        setPhase("go");
        buzz(12);
      },
      700 + Math.random() * 1400,
    );
  };

  const hit = () => {
    if (phase === "idle" || phase === "done") {
      start();
      return;
    }
    if (phase === "wait") {
      clear();
      setPhase("done");
      setMs(null);
      return;
    }
    if (phase === "go" && t0.current != null) {
      const v = Math.round(performance.now() - t0.current);
      setMs(v);
      setTrials((n) => n + 1);
      setPhase("done");
      buzz(8);
    }
  };

  const label =
    phase === "idle"
      ? "Start the drill"
      : phase === "wait"
        ? "Wait for yellow…"
        : phase === "go"
          ? "Now!"
          : trials > 0
            ? `Again${ms != null ? ` · ${ms} ms` : ""}`
            : "Try again";

  return (
    <div className={`man-game man-game--${phase}`} data-phase={phase}>
      <div className="man-game__head">
        <p className="man-caps m-0">Quick-eye drill</p>
        <p className="man-caps m-0 man-game__phase" aria-live="polite">
          {phase === "idle" ? "Ready" : phase === "wait" ? "Hold" : phase === "go" ? "Go" : ms != null ? `${ms} ms` : "Too soon"}
        </p>
      </div>

      <div className="man-game__stage" aria-hidden="true">
        <span className="man-game__ball" />
        <span className="man-game__stripe man-game__stripe--a" />
        <span className="man-game__stripe man-game__stripe--b" />
      </div>

      <button key={phase} ref={btn} type="button" className="man-game__btn" onClick={hit} data-phase={phase}>
        {label}
      </button>

      <p className="man-small m-0 man-game__note">
        {trials > 0 ? `${trials} ${trials === 1 ? "run" : "runs"}. ` : ""}Practice only — no tickets, no stakes.
      </p>
    </div>
  );
}

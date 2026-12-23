"use client";

import { useRef, useState } from "react";

/**
 * A tiny reaction game: press when the ball turns yellow. It is a working, keyboard-accessible,
 * no-stakes plaything that echoes the spot-the-ball skill loop (it does not touch picks, basket or
 * game state).
 */
export function ManaGameControl() {
  const [phase, setPhase] = useState<"idle" | "wait" | "go" | "done">("idle");
  const [ms, setMs] = useState<number | null>(null);
  const [trials, setTrials] = useState(0);
  const t0 = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const start = () => {
    clear();
    setPhase("wait");
    setMs(null);
    timer.current = setTimeout(() => {
      t0.current = performance.now();
      setPhase("go");
    }, 600 + Math.random() * 1400);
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
      setMs(Math.round(performance.now() - t0.current));
      setTrials((n) => n + 1);
      setPhase("done");
    }
  };

  return (
    <div className="man-game">
      <p className="man-caps m-0">Quick-eye drill</p>
      <p className="man-game__flip" aria-live="polite">
        {phase === "idle" && "⚪"}
        {phase === "wait" && "⚪"}
        {phase === "go" && "🟡"}
        {phase === "done" && (ms != null ? `${ms} ms` : "Too soon")}
      </p>
      <button type="button" className="man-game__btn" onClick={hit}>
        {phase === "idle" && "Start the drill"}
        {phase === "wait" && "Wait for yellow…"}
        {phase === "go" && "Now!"}
        {phase === "done" && (trials > 0 ? `Again · best ${ms != null ? ms + " ms" : "—"}` : "Try again")}
      </button>
      <p className="man-small m-0" style={{ opacity: 0.7 }}>
        {trials > 0 ? `${trials} ${trials === 1 ? "run" : "runs"} so far. ` : ""}Practice only — no tickets, no stakes.
      </p>
    </div>
  );
}

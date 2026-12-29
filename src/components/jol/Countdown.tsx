"use client";

import { useEffect, useState } from "react";

/**
 * Days left until the competition closes — from the real closing time.
 * Shown in the home hero.
 */
export function Countdown({ closesAt }: { closesAt: string }) {
  const target = new Date(closesAt).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const ms = (now ?? target) < target ? target - (now ?? target) : 0;
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);

  return (
    <p className="x-countdown" aria-live="off">
      <span className="x-cd-num">
        {days}
        <small>days</small>
      </span>
      <span className="x-cd-unit">
        {hours}h {mins}m
      </span>
      <span className="x-cd-label">until pins close</span>
    </p>
  );
}

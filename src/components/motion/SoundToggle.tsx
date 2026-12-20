"use client";

import { useSyncExternalStore } from "react";
import { sound } from "@/lib/sound";

export function SoundToggle() {
  const on = useSyncExternalStore(sound.subscribe, sound.on, () => false);
  return (
    <button type="button" aria-pressed={on} onClick={() => sound.set(!on)} className="meta edge-press inline-flex min-h-[44px] items-center gap-2 text-ink-muted hover:text-ink">
      <span aria-hidden="true" className={`h-2 w-2 border border-current ${on ? "bg-current" : ""}`} />
      Sound {on ? "on" : "off"}
    </button>
  );
}

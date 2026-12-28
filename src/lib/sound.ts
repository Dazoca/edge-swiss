/** Interface sound. On by default; a visitor can turn it off in the footer. */
const KEY = "edge-sound";
let ctx: AudioContext | null = null;
const subs = new Set<() => void>();

export const sound = {
  on(): boolean {
    try {
      const v = window.localStorage.getItem(KEY);
      // Default on: a first visit hears the game; the footer toggle turns it off for good.
      return v === null ? true : v === "1";
    } catch {
      return false;
    }
  },
  set(v: boolean) {
    try {
      window.localStorage.setItem(KEY, v ? "1" : "0");
    } catch {}
    subs.forEach((f) => f());
    if (v) tick("add");
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  },
};

/** One short click. "add" for a ticket, "lock" for a pick. */
export function tick(kind: "add" | "lock" | "snap" | "win") {
  if (typeof window === "undefined" || !sound.on()) return;
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    if (kind === "win") {
      // soft three-note chime
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const oo = ctx!.createOscillator(); const gg = ctx!.createGain();
        oo.type = "sine"; oo.frequency.setValueAtTime(f, t + i * 0.09);
        gg.gain.setValueAtTime(0.0001, t + i * 0.09);
        gg.gain.exponentialRampToValueAtTime(0.05, t + i * 0.09 + 0.02);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.5);
        oo.connect(gg).connect(ctx!.destination); oo.start(t + i * 0.09); oo.stop(t + i * 0.09 + 0.55);
      });
      return;
    }
    o.type = "square";
    o.frequency.setValueAtTime(kind === "snap" ? 2600 : kind === "add" ? 1800 : 900, t);
    o.frequency.exponentialRampToValueAtTime(kind === "add" ? 900 : 300, t + 0.04);
    g.gain.setValueAtTime(kind === "snap" ? 0.02 : 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.07);
  } catch {}
}

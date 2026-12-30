/** The three steps, drawn in dots: choose one, place your pick, the closest wins. */
type Dot = [number, number, number, number?];
const field = (fn: (x: number, y: number) => [number, number?] | null): Dot[] =>
  Array.from({ length: 84 }, (_, i) => [i % 12, Math.floor(i / 12)]).flatMap(([x, y]) => { const o = fn(x, y); return o ? [[x * 10 + 5, y * 10 + 5, +o[0].toFixed(2), o[1]] as Dot] : []; });
const PICKED = ["2,1", "6,4", "9,2"];
const ART = {
  choose: field((x, y) => (PICKED.includes(`${x},${y}`) ? [4.6] : [1.5, 0.55])),
  place: field((x, y) => { const d = Math.hypot(x - 7, y - 3); return d < 0.5 ? null : [Math.max(1, 3.9 - d * 0.62), 0.7]; }),
  near: [[60, 35, 6], [71, 26, 4], [38, 50, 2.4, 0.6], [84, 46, 2.4, 0.6], [34, 22, 2.4, 0.6], [88, 16, 2.4, 0.6], [60, 64, 2.4, 0.6], [22, 38, 2.4, 0.6]] as Dot[],
};
export function StepDots({ step }: { step: keyof typeof ART }) {
  return (
    <svg viewBox="0 0 120 70" fill="currentColor" aria-hidden="true">
      {step === "near" ? <g fill="none" stroke="currentColor" opacity=".5"><circle cx="60" cy="35" r="13" /><circle cx="60" cy="35" r="24" /><circle cx="60" cy="35" r="34" /></g> : null}
      {ART[step].map(([x, y, r, o]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} opacity={o} />)}
      {step === "place" ? <g fill="none" stroke="currentColor" strokeWidth="2"><circle cx="75" cy="35" r="8" /><path d="M60 35h8M82 35h8M75 20v8M75 42v8" /></g> : null}
    </svg>
  );
}

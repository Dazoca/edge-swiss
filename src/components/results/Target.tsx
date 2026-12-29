/** Direction is not published, so each dot gets a steady one of its own. Only its distance from the middle means anything. */
const turn = (i: number) => (i * 137.508 * Math.PI) / 180;

export type TargetPick = { px: number; me?: boolean; label?: string };

/** The ball in the middle and every pick at its true distance (square-root scale, so close picks have room). */
export function Target({ picks, rings = [10, 50, 150], title, className = "" }: { picks: TargetPick[]; rings?: number[]; title: string; className?: string }) {
  const max = Math.max(...rings, ...picks.map((p) => p.px)), R = 292, at = (px: number) => 34 + Math.sqrt(px / max) * (R - 34);
  return (
    <svg className={`target ${className}`} viewBox="0 0 640 640" role="img" aria-label={title}>
      {rings.map((r) => (
        <g key={r}>
          <circle className="target-ring" cx="320" cy="320" r={at(r)} />
          <text x={320 + at(r) * 0.7071 + 8} y={320 - at(r) * 0.7071 - 6}>{r} px</text>
        </g>
      ))}
      {picks.map((p, i) => {
        const a = turn(i + 3), x = 320 + Math.cos(a) * at(p.px), y = 320 + Math.sin(a) * at(p.px);
        return p.me ? (
          <g key={i} className="target-me">
            <line x1="320" y1="320" x2={x.toFixed(1)} y2={y.toFixed(1)} />
            <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="14" />
            {p.label ? <text x={(x > 400 ? x - 24 : x + 24).toFixed(1)} y={(y + 8).toFixed(1)} textAnchor={x > 400 ? "end" : "start"}>{p.label}</text> : null}
          </g>
        ) : <circle key={i} className="target-dot" cx={x.toFixed(1)} cy={y.toFixed(1)} r="4.5" />;
      })}
      <circle className="target-ball" cx="320" cy="320" r="26" />
    </svg>
  );
}

/** Made-up distances for the example target. Always shown with the words "Example only". */
export const EXAMPLE_PICKS: TargetPick[] = [{ px: 21, me: true, label: "Your pick" }, ...Array.from({ length: 120 }, (_, i) => ({ px: 3 + ((i * 7919) % 1470) / 10 }))];

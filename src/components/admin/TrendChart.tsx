/** Lightweight server-rendered SVG bar chart. Handles all-zero/empty series. */
export function TrendChart({ title, points, format = (n: number) => String(n) }: { title: string; points: { day: string; value: number }[]; format?: (n: number) => string }) {
  const W = 600, H = 140, pad = 18;
  const max = Math.max(0, ...points.map((p) => p.value));
  const total = points.reduce((s, p) => s + p.value, 0);
  const bw = points.length ? (W - pad * 2) / points.length : 0;
  return (
    <figure className="border border-rule p-4">
      <figcaption className="mb-2 flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">{title}</span>
        <span className="font-mono text-[12px]">{format(total)} total · peak {format(max)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${title} by day`}>
        <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} stroke="currentColor" strokeOpacity={0.25} />
        {points.map((p, i) => {
          const h = max ? ((H - pad * 2) * p.value) / max : 0;
          return (
            <rect key={p.day} x={pad + i * bw + bw * 0.12} width={Math.max(1, bw * 0.76)} y={H - pad - h} height={h} fill="currentColor" opacity={0.85}>
              <title>{`${p.day}: ${format(p.value)}`}</title>
            </rect>
          );
        })}
        {points.length > 0 && <>
          <text x={pad} y={H - 4} fontSize={10} fill="currentColor" opacity={0.6}>{points[0].day}</text>
          <text x={W - pad} y={H - 4} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.6}>{points[points.length - 1].day}</text>
        </>}
        {!max && <text x={W / 2} y={H / 2} fontSize={12} textAnchor="middle" fill="currentColor" opacity={0.5}>No activity in this period</text>}
      </svg>
    </figure>
  );
}

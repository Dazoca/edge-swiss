/** One hole per ticket. A hole is punched when its pick is placed. */
export function PunchStrip({ total, done, max = 24 }: { total: number; done: number; max?: number }) {
  const n = Math.min(total, max);
  return (
    <span className="edge-punch" role="img" aria-label={`${done} of ${total} picks placed`}>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} data-on={i < done ? "true" : undefined} />
      ))}
      {total > max ? <span className="meta">+{total - max}</span> : null}
    </span>
  );
}

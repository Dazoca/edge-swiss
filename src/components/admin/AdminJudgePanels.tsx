import Link from "next/link";
import type { JudgingView } from "@/lib/admin/judging-types";

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/**
 * The state of the judging in one line: how many marks are in, what the aggregate is once
 * they all are, and the closest pick with the member's name.
 *
 * This is the answer to "where are we?" — it was previously scattered across a progress
 * bar in the table, a marks list and a result section further down.
 */
export function AdminJudgeStrip({ view }: { view: JudgingView }) {
  const { competition: c, marks, image, aggregate, closest, result } = view;
  const complete = marks.length === 5;
  const confirmed = result?.status === "confirmed";

  const states: { label: string; value: string; tone?: "ok" | "warn" | "mute" }[] = [
    { label: "Image", value: image ? `${image.width}×${image.height}` : "missing", tone: image ? "ok" : "warn" },
    { label: "Marks", value: `${marks.length} of 5`, tone: complete ? "ok" : marks.length ? undefined : "warn" },
  ];
  if (aggregate) states.push({ label: "Aggregate", value: `X ${fmt(aggregate.x)} · Y ${fmt(aggregate.y)}` });
  if (closest) states.push({ label: "Closest pick", value: `${closest.distance.toFixed(1)} px`, tone: "ok" });
  if (result) states.push({ label: "Result", value: confirmed ? "Confirmed" : "Provisional", tone: confirmed ? "ok" : "warn" });

  return (
    <section className="edge-judge-strip" aria-label="Judging progress">
      <div className="edge-judge-strip__head">
        <span className="edge-judge-strip__label">{c.number} · {c.status}</span>
        <span className="edge-judge-strip__title">{c.title ?? c.slug}</span>
      </div>
      <dl className="edge-judge-strip__facts">
        {states.map((s) => (
          <div key={s.label} className="edge-judge-strip__fact" data-tone={s.tone}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * The aggregated judge point (mean of the five marks) and the closest player pick — with
 * who it belonged to. This is the thing the judging exists to produce, so it is the
 * headline of the page, not a row in a table.
 */
export function AdminJudgeAggregate({ view, confirmed }: { view: JudgingView; confirmed: boolean }) {
  const { aggregate, closest, result } = view;
  if (!aggregate) return null;

  return (
    <section className="edge-judge-agg" aria-label="Judged point and closest pick">
      <div className="edge-judge-agg__col">
        <span className="edge-judge-agg__k">Aggregated judge point</span>
        <span className="edge-judge-agg__v">X {fmt(aggregate.x)} · Y {fmt(aggregate.y)}</span>
        <span className="edge-judge-agg__note">
          Mean of five marks · panel spread {aggregate.spread.toFixed(1)} px
        </span>
      </div>

      <div className="edge-judge-agg__col edge-judge-agg__col--winner">
        <span className="edge-judge-agg__k">{confirmed ? "Winner" : "Provisional winner"}</span>
        {closest ? (
          <>
            <span className="edge-judge-agg__v">{closest.playerName ?? `Ticket N°${closest.number}`}</span>
            {closest.playerName ? <span className="edge-judge-agg__sub">Ticket N°{closest.number} · {closest.playerEmail ?? "no email"}</span> : null}
            <span className="edge-judge-agg__note">
              Closest pick · {closest.distance.toFixed(1)} px from the aggregate · {closest.prizeName ?? "—"}
            </span>
          </>
        ) : (
          <span className="edge-judge-agg__v edge-judge-agg__v--mute">No valid picks</span>
        )}
        {result?.needsPanelVote ? <span className="edge-judge-agg__warn">Tied on distance — a panel vote decides</span> : null}
      </div>
    </section>
  );
}

/** The five marks with each judge's distance from the aggregate, so an outlier is obvious. */
export function AdminJudgeMarks({ view }: { view: JudgingView }) {
  const { marks, aggregate } = view;
  if (!aggregate || marks.length < 5) return null;
  const rows = marks
    .filter((m) => m.x != null && m.y != null)
    .map((m) => ({ ...m, d: Math.hypot((m.x as number) - aggregate.x, (m.y as number) - aggregate.y) }))
    .sort((a, b) => a.d - b.d);
  return (
    <section aria-label="Judge marks against the aggregate">
      <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-3">Judge marks</h2>
      <table className="w-full text-[14px]">
        <thead><tr className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted text-left border-b border-rule"><th className="py-2">Slot</th><th>Judge</th><th>Mark</th><th>Distance from aggregate</th></tr></thead>
        <tbody>{rows.map((m) => (
          <tr key={m.slot} className="border-b border-rule">
            <td className="py-2 font-mono">J{m.slot}</td>
            <td>{m.name ?? "—"}</td>
            <td className="font-mono">X {fmt(m.x as number)} / Y {fmt(m.y as number)}</td>
            <td className="font-mono">{m.d.toFixed(1)} px</td>
          </tr>))}</tbody>
      </table>
    </section>
  );
}

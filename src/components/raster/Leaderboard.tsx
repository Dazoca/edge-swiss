export type LeaderboardRow = {
  rank: number;
  name: string;
  value: string;
};

export function Leaderboard({
  rows,
  ownName,
  caption,
}: {
  rows: LeaderboardRow[];
  ownName?: string;
  caption?: string;
}) {
  return (
    <table className="w-full border-t border-rule text-left">
      {caption ? (
        <caption className="pb-2 text-left font-mono text-[11px] uppercase leading-[14px] tracking-[0.04em] text-ink-muted">
          {caption}
        </caption>
      ) : null}
      <thead>
        <tr className="border-b border-rule-strong">
          <th className="py-2 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-muted">
            #
          </th>
          <th className="py-2 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-muted">
            Member
          </th>
          <th className="py-2 text-right font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-muted">
            Qualified
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const own = ownName !== undefined && row.name === ownName;
          return (
            <tr
              key={`${row.rank}-${row.name}`}
              className={`border-b border-rule ${own ? "bg-paper-sunk" : ""}`}
            >
              <td className="py-3 font-mono text-[11px] tabular-nums text-ink-muted">
                {String(row.rank).padStart(2, "0")}
              </td>
              <td className="py-3 text-[15px]">{row.name}</td>
              <td className="py-3 text-right text-[15px] tabular-nums">{row.value}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

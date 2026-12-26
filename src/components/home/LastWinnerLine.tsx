import Link from "next/link";
import { latestResult } from "@/lib/data/results";
import { PAST_WINNERS } from "@/lib/mock/past-winners";

/**
 * Proof of life under the hero: a real winner, their prize and how close they were.
 * Answers "is this actually real?" before the visitor scrolls past the fold. Links to
 * the winners wall. Falls back to the fixture archive while no result is published.
 */
export async function LastWinnerLine() {
  const r = await latestResult();
  const hasResult = r.source === "database" && r.story;
  const name = hasResult ? r.story?.displayName ?? r.winner : PAST_WINNERS[0]?.name ?? "";
  const prize = hasResult ? r.prizeName : PAST_WINNERS[0]?.prize ?? "";
  const distance = hasResult ? r.distancePx : PAST_WINNERS[0]?.distancePx ?? 0;
  if (!name) return null;

  return (
    <Link href="/winners" className="edge-last-winner group mt-8 inline-flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="edge-last-winner__dot" aria-hidden="true" />
      <span className="text-[14px] leading-snug">
        <strong className="font-medium text-ink">{name}</strong>{" "}
        <span className="text-taupe">won the {prize} — </span>
        <span className="tabular font-medium text-ink">{distance.toFixed(1)} px</span>{" "}
        <span className="text-taupe">from the ball.</span>
      </span>
      <span className="text-[14px] font-medium text-ink underline decoration-1 underline-offset-4 group-hover:decoration-transparent">See the winners →</span>
    </Link>
  );
}

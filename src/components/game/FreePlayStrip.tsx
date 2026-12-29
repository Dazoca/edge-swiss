import Link from "next/link";

/** The way into free play from other pages. */
export function FreePlayStrip() {
  return (
    <section className="fs" data-free-play>
      <h2>Try it for nothing</h2>
      <div><p>A free go on a match picture, and one new photo a day with a leaderboard. No purchase needed. 18+ only.</p><Link href="/free-play" data-ball="purple" className="fb-btn fb-btn--night">Free play →</Link></div>
    </section>
  );
}

import Link from "next/link";

/** "18+ · SA residents · Play responsibly" — sits next to every add / pay button. */
export function PlayResponsibly({ className = "" }: { className?: string }) {
  return (
    <p className={"edge-legal-line " + className}>
      18+ · SA residents ·{" "}
      <Link href="/responsible-play">Play responsibly</Link>
    </p>
  );
}

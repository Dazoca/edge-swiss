import { variantSrc } from "./Game";

/** The match photo with your picks on it, cropped to its box around them. */
export function PickMap({ image, width, height, picks }: { image: string; width: number; height: number; picks: { x: number; y: number }[] }) {
  const mean = (f: (p: { x: number; y: number }) => number, d: number) => (picks.length ? picks.reduce((a, p) => a + f(p), 0) / picks.length : d);
  const at = { x: mean((p) => p.x, width / 2) / width, y: mean((p) => p.y, height / 2) / height };
  return (
    <div className="pm" style={{ ["--r" as string]: width / height, ["--x" as string]: at.x, ["--y" as string]: at.y }}>
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={variantSrc(image, 1280)} alt={picks.length ? `Your ${picks.length === 1 ? "pick" : `${picks.length} picks`} on the match photo` : "The match photo"} loading="lazy" />
        {picks.map((p, i) => <i key={i} style={{ left: `${(p.x / width) * 100}%`, top: `${(p.y / height) * 100}%` }} />)}
      </div>
    </div>
  );
}

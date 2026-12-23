/**
 * Seamless marquee: one CSS transform loop, duplicated track, no JS.
 * `tone` picks the band colour (ink on yellow, or yellow on ink).
 */
export function ManaMarquee({
  words,
  tone = "yellow",
  speed = 46,
  reverse = false,
}: {
  words: string[];
  tone?: "yellow" | "ink" | "green";
  speed?: number;
  reverse?: boolean;
}) {
  const line = [...words, ...words];
  return (
    <div className={`man-marquee man-marquee--${tone}`} aria-hidden="true">
      <div
        className="man-marquee__track"
        style={{ animationDuration: `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        {[0, 1].map((pass) => (
          <span className="man-marquee__pass" key={pass}>
            {line.map((w, i) => (
              <span className="man-marquee__item" key={w + i}>
                {w}
                <i className="man-marquee__dot">·</i>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

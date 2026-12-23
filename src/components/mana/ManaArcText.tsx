/**
 * Typographic sculpture: live SVG text on a path — the words arch over the page like a
 * painted mural line. The curve is an exact arc so the baseline stays optically even.
 * `text` is uppercased here; a pink five-lobed flower sticker (navy offset shadow) overlaps
 * one end to break the symmetry.
 */
export function ManaArcText({
  text = "Spot the ball · Pick your spot ·",
  className,
  flower = true,
}: {
  text?: string;
  className?: string;
  flower?: boolean;
}) {
  const id = "man-arc-path";
  const flowers = !flower ? null : (
    <svg className="man-arc__sticker" viewBox="0 0 100 100" aria-hidden="true">
      <g transform="translate(5 5)" fill="var(--m-navy)">
        <circle cx="50" cy="24" r="20" /><circle cx="74" cy="42" r="20" /><circle cx="64" cy="72" r="20" />
        <circle cx="36" cy="72" r="20" /><circle cx="26" cy="42" r="20" />
      </g>
      <g fill="var(--m-pink)">
        <circle cx="50" cy="24" r="20" /><circle cx="74" cy="42" r="20" /><circle cx="64" cy="72" r="20" />
        <circle cx="36" cy="72" r="20" /><circle cx="26" cy="42" r="20" />
      </g>
      <circle cx="50" cy="48" r="13" fill="var(--m-yellow)" />
    </svg>
  );

  return (
    <div className={className ? `man-arc ${className}` : "man-arc"}>
      <svg viewBox="0 0 1000 320" className="man-arc__svg" aria-hidden="true" focusable="false">
        <defs>
          <path id={id} d="M10 236 C 170 48, 830 48, 990 236" fill="none" />
        </defs>
        <text className="man-arc__text">
          <textPath href={"#" + id} startOffset="50%" textAnchor="middle">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
      {flowers}
    </div>
  );
}

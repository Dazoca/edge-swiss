/** Typographic sculpture: an arched live-text word that follows a curve, with a pink flower sticker. */
export function ManaArcText({ text = "Closest pick wins", className }: { text?: string; className?: string }) {
  const id = "man-arc-" + text.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  return (
    <div className={className} style={{ position: "relative", width: "100%" }}>
      <svg viewBox="0 0 1000 320" style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }} aria-hidden="true">
        <defs>
          <path id={id} d="M20 250 C 200 40, 800 40, 980 250" fill="none" />
        </defs>
        <text
          style={{
            fontFamily: "var(--m-font)",
            fontSize: 74,
            fontWeight: 400,
            letterSpacing: 0,
            textTransform: "uppercase",
            fill: "var(--m-ink)",
          }}
        >
          <textPath href={"#" + id} startOffset="50%" textAnchor="middle">
            {text.toUpperCase()}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

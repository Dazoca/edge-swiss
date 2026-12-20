/** Viewfinder corners and edge ruler for a measured frame. Decorative; sits above the image, ignores the pointer. */
export function Brackets({ ruler = true }: { ruler?: boolean }) {
  return (
    <span className="edge-brackets" aria-hidden="true">
      <i className="tl" />
      <i className="tr" />
      <i className="bl" />
      <i className="br" />
      {ruler ? <b /> : null}
    </span>
  );
}

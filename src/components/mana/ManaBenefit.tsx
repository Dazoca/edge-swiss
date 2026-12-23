import { ManaEmblem } from "./ManaArt";

export function ManaBenefit({
  kind,
  title,
  body,
}: {
  kind: "accuracy" | "prizes" | "skill" | "practice";
  title: string;
  body: string;
}) {
  return (
    <article className="man-benefit">
      <p className="man-benefit__cap m-0">{title}</p>
      <div className="man-benefit__emblem">
        <ManaEmblem kind={kind} />
      </div>
      <p>{body}</p>
    </article>
  );
}

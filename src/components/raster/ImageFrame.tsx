import type { ReactNode } from "react";

const RATIOS: Record<string, string> = {
  portrait: "4 / 5",
  tall: "2 / 3",
  square: "1 / 1",
  wide: "16 / 9",
};

export function ImageFrame({
  src,
  alt,
  caption,
  meta,
  ratio = "portrait",
  className,
}: {
  src?: string;
  alt: string;
  caption?: ReactNode;
  meta?: { left: string; right: string };
  ratio?: keyof typeof RATIOS | string;
  className?: string;
}) {
  return (
    <figure className={className ? `m-0 ${className}` : "m-0"}>
      <div
        className="rs-img rs-grain"
        style={{ aspectRatio: RATIOS[ratio] ?? ratio }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} />
        ) : (
          <PicturePlaceholder />
        )}
        {meta ? (
          <div className="rs-img__meta">
            <span className="rs-meta">{meta.left}</span>
            <span className="rs-meta">{meta.right}</span>
          </div>
        ) : null}
      </div>
      {caption ? (
        <figcaption className="rs-cap">
          <span className="rs-meta text-ink">{caption}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}

export function PicturePlaceholder({ label }: { label?: string }) {
  return (
    <div className="rs-ph h-full w-full items-end">
      {label ? <span className="rs-meta relative z-10">{label}</span> : null}
    </div>
  );
}

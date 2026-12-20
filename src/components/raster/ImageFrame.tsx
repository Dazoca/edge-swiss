import type { ReactNode } from "react";

export function ImageFrame({
  src,
  alt,
  caption,
  ratio = "4 / 5",
  className,
}: {
  src?: string;
  alt: string;
  caption?: ReactNode;
  ratio?: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <div
        className="w-full overflow-hidden bg-paper-sunk"
        style={{ aspectRatio: ratio }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className="h-full w-full object-cover grayscale contrast-[1.15]"
          />
        ) : (
          <PicturePlaceholder />
        )}
      </div>
      {caption ? (
        <figcaption className="mt-3 border-t border-rule pt-2 font-mono text-[11px] uppercase leading-[14px] tracking-[0.04em] text-ink-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function PicturePlaceholder({ label }: { label?: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      {label ? (
        <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
          {label}
        </span>
      ) : null}
    </div>
  );
}

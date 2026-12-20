import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "ink" | "signal" | "ghost";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 border border-transparent px-6 text-[13px] font-medium uppercase tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-signal-ink disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  ink: "bg-ink text-paper hover:bg-signal hover:text-on-signal",
  signal: "bg-signal text-on-signal hover:bg-ink hover:text-paper",
  ghost: "border-ink text-ink hover:bg-ink hover:text-paper",
};

const sizes: Record<Size, string> = {
  md: "h-12",
  sm: "h-8 px-4 text-[11px]",
};

export function Button({
  children,
  href,
  variant = "ink",
  size = "md",
  block,
  disabled,
  type = "button",
  onClick,
  ariaLabel,
}: {
  children: ReactNode;
  href?: string;
  variant?: Variant;
  size?: Size;
  block?: boolean;
  disabled?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const cls = cn(
    base,
    variants[variant],
    sizes[size],
    block && "w-full",
    disabled && "bg-paper-sunk text-ink-muted hover:bg-paper-sunk hover:text-ink-muted",
  );
  if (href && !disabled) {
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} type={type} disabled={disabled} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

export function TextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "text-[13px] font-medium uppercase tracking-[0.06em] underline decoration-1 underline-offset-4 hover:text-signal-ink",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function ArrowButton({
  label,
  href,
  onClick,
  direction = "→",
}: {
  label: string;
  href?: string;
  onClick?: () => void;
  direction?: "→" | "↗" | "←";
}) {
  const cls =
    "inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink text-lg hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-signal-ink";
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={label}>
        {direction}
      </Link>
    );
  }
  return (
    <button className={cls} type="button" aria-label={label} onClick={onClick}>
      {direction}
    </button>
  );
}

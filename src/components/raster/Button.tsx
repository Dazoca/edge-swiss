import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "ink" | "signal" | "ghost";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-3 border border-transparent text-[13px] font-medium uppercase leading-none tracking-[0.06em] transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-signal-ink disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  ink: "border-ink bg-ink text-paper hover:border-signal hover:bg-signal hover:text-on-signal",
  signal: "border-signal bg-signal text-on-signal hover:border-ink hover:bg-ink hover:text-paper",
  ghost: "border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
};

const sizes: Record<Size, string> = {
  md: "h-12 px-6",
  sm: "h-8 px-3 text-[11px]",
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
    disabled &&
      "border-paper-sunk bg-paper-sunk text-ink-muted hover:border-paper-sunk hover:bg-paper-sunk hover:text-ink-muted",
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
        "text-[13px] font-medium uppercase leading-none tracking-[0.06em] underline decoration-1 underline-offset-[6px] hover:text-signal-ink",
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
    "inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink text-lg transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-signal-ink";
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

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "ink" | "signal" | "ghost" | "lime" | "bone";
type Size = "lg" | "md" | "sm";

// design.md buttons: 52px tall, 28px side padding, Inter 15/500, square corners, sentence case.
const base =
  "edge-btn inline-flex items-center justify-center gap-2 border border-transparent text-[15px] font-medium leading-none tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-signal-ink disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  ink: "border-ink bg-ink text-bone hover:bg-[#2a2825]",
  signal: "border-ink bg-ink text-bone hover:bg-[#2a2825]",
  ghost: "border-ink bg-transparent text-ink hover:bg-ink hover:text-bone",
  lime: "border-ink bg-ink text-bone hover:bg-[#2a2825]",
  bone: "border-bone bg-bone text-ink hover:bg-white",
};

const sizes: Record<Size, string> = {
  lg: "h-[56px] px-10",
  md: "h-[52px] px-7",
  sm: "h-10 px-4 text-[13px]",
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
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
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
        "text-[13px] font-medium uppercase leading-none tracking-[0.06em] underline decoration-1 underline-offset-[6px] transition-[text-underline-offset] duration-200 hover:underline-offset-[10px] hover:text-signal-ink",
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

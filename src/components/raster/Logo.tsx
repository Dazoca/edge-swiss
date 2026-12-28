/** The mark: four outer bars in ink, the centre square in deep green. */
export function Logo({ className, duotone = true, label }: { className?: string; duotone?: boolean; label?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      aria-label={label ?? "Logo"}
      className={className}
      role="img"
    >
      <rect width="60" height="20" fill={duotone ? "#141414" : "currentColor"} />
      <rect width="20" height="60" fill={duotone ? "#141414" : "currentColor"} />
      <rect x="36" y="76" width="60" height="20" fill={duotone ? "#141414" : "currentColor"} />
      <rect x="76" y="36" width="20" height="60" fill={duotone ? "#141414" : "currentColor"} />
      <rect x="38" y="38" width="20" height="20" fill={duotone ? "#1f3a2e" : "currentColor"} />
    </svg>
  );
}

/** The mark: four outer bars in ink, and the ball in the middle. */
export function Logo({ className, duotone = true }: { className?: string; duotone?: boolean }) {
  return (
    <svg
      viewBox="0 0 96 96"
      aria-label="Edge Swiss"
      className={className}
      role="img"
    >
      <rect width="60" height="20" fill="currentColor" />
      <rect width="20" height="60" fill="currentColor" />
      <rect x="36" y="76" width="60" height="20" fill="currentColor" />
      <rect x="76" y="36" width="20" height="60" fill="currentColor" />
      <circle cx="48" cy="48" r="13" fill={duotone ? "#d4ff4a" : "currentColor"} />
    </svg>
  );
}

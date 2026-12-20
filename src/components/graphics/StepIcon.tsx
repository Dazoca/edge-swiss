export type StepIconName = "browse" | "ticket" | "pick" | "lock" | "judge" | "win";

/** Line icons for the steps. One weight, square ends, drawn on a 32px grid. */
export function StepIcon({ name, size = 32, className = "" }: { name: StepIconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      aria-hidden="true"
      className={className}
    >
      {name === "browse" && <path d="M4 4h10v10H4zM18 4h10v10H18zM4 18h10v10H4zM18 18h10v10H18z" />}
      {name === "ticket" && (
        <>
          <path d="M3 8h26v5a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6z" />
          <path d="M21 9v14" strokeDasharray="2 3" />
        </>
      )}
      {name === "pick" && (
        <>
          <circle cx={16} cy={16} r={6} />
          <path d="M16 3v8M16 21v8M3 16h8M21 16h8" />
        </>
      )}
      {name === "lock" && (
        <>
          <path d="M7 14h18v14H7z" />
          <path d="M11 14v-4a5 5 0 0 1 10 0v4M16 19v4" />
        </>
      )}
      {name === "judge" && (
        <>
          <path d="M16 12v8M12 16h8" />
          <circle cx={9} cy={8} r={2} />
          <circle cx={24} cy={9} r={2} />
          <circle cx={26} cy={21} r={2} />
          <circle cx={14} cy={27} r={2} />
          <circle cx={5} cy={20} r={2} />
        </>
      )}
      {name === "win" && (
        <>
          <circle cx={16} cy={16} r={12} />
          <circle cx={16} cy={16} r={6} />
          <circle cx={16} cy={16} r={1.5} fill="currentColor" />
        </>
      )}
    </svg>
  );
}

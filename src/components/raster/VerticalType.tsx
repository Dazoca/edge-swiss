export function VerticalType({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex select-none items-end justify-start bg-frame px-3 py-6 text-on-frame"
      aria-hidden="true"
    >
      <span
        className="whitespace-nowrap font-[family-name:var(--font-poster)] text-[48px] uppercase leading-none tracking-[0.02em]"
        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        {children}
      </span>
    </div>
  );
}

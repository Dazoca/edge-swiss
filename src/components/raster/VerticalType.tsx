export function VerticalType({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full items-end justify-center bg-frame px-3 py-6 text-on-frame">
      <span className="rs-spine rs-spine--on-frame text-[96px]">{children}</span>
    </div>
  );
}

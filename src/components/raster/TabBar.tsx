import Link from "next/link";

export function TabBar({
  items,
  current,
}: {
  items: Array<{ label: string; href: string }>;
  current?: string;
}) {
  return (
    <nav
      aria-label="Account"
      className="fixed inset-x-0 bottom-0 z-40 grid border-t-2 border-ink bg-paper md:hidden"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => {
        const active = item.href === current;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex h-14 items-center justify-center font-mono text-[10px] uppercase tracking-[0.04em] ${
              active ? "text-signal-ink" : "text-ink-muted"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

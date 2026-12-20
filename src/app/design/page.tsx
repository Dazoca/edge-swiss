import { Logo } from "@/components/raster/Logo";

export default function DesignPage() {
  return (
    <main className="px-5 py-12 md:px-12">
      <header className="flex items-center justify-between border-b-2 border-ink pb-4">
        <div className="flex items-center gap-3">
          <Logo className="h-8 w-8" />
          <span className="font-display text-[20px] font-semibold tracking-[-0.05em]">
            Edge Swiss
          </span>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
          {`{00} Design system`}
        </span>
      </header>
      <section className="mt-12">
        <h1 className="font-display text-[72px] leading-[0.9] font-semibold tracking-[-0.04em]">
          Raster
          <span className="block text-ink-faint">on paper</span>
        </h1>
        <p className="mt-6 max-w-[62ch] text-ink-muted">
          Component gallery placeholder — the full set for the Edge Swiss
          build lands with M0.
        </p>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen px-5 py-12 md:px-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
        Edge Swiss — Foundation build
      </p>
      <h1 className="mt-6 font-display text-[72px] leading-[0.9] font-semibold tracking-[-0.04em]">
        Sharp picks.
        <span className="block text-ink-faint">Straight lines.</span>
      </h1>
      <p className="mt-8 max-w-[62ch] text-[16px] leading-[1.5]">
        Placeholder home. The catalogue, game and checkout land in milestones
        M2 and M3. The design system lives at{" "}
        <a className="underline decoration-signal-ink" href="/design">
          /design
        </a>
        .
      </p>
    </main>
  );
}

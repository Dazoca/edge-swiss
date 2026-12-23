import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";

/** Plain reading page: help, responsible play, rules. */
export function TextPage({ label, title, lead, current, children }: { label: string; title: string; lead?: React.ReactNode; current?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Masthead current={current} />
      <main className="page pb-24">
        <div className="edge-eyebrow pt-6"><MetaLabel className="text-ink">{label}</MetaLabel></div>
        <h1 className="h-xl mt-8 max-w-[18ch]">{title}</h1>
        {lead ? <p className="mt-6 max-w-[58ch] text-[17px] leading-[27px] text-ink-muted">{lead}</p> : null}
        <div className="edge-prose mt-14 max-w-[68ch]">{children}</div>
      </main>
      <Footer />
    </div>
  );
}

export function Q({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-rule py-1">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-[22px] font-normal leading-[1.2] tracking-[-0.01em]">
        {q}<span aria-hidden className="text-ink-muted transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pb-6 text-[16px] leading-[26px] text-ink-muted">{children}</div>
    </details>
  );
}

import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";

/** Plain reading page: help, responsible play, rules. */
export function TextPage({ label, title, lead, current, children }: { label: string; title: string; lead?: React.ReactNode; current?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Masthead current={current} />
      <main className="page pb-20">
        <div className="border-b border-rule pt-6 pb-2"><MetaLabel className="text-ink">{label}</MetaLabel></div>
        <h1 className="h-xl mt-8 max-w-[18ch]">{title}</h1>
        {lead ? <p className="mt-6 max-w-[60ch] text-[17px] leading-[26px] text-ink-muted">{lead}</p> : null}
        <div className="edge-prose mt-12 max-w-[68ch]">{children}</div>
      </main>
      <Footer />
    </div>
  );
}

export function Q({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-rule py-1">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-medium leading-6">
        {q}<span aria-hidden className="text-ink-muted transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pb-5 text-[15px] leading-[24px] text-ink-muted">{children}</div>
    </details>
  );
}

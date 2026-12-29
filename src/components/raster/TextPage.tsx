import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { PressTitle } from "@/components/motion/PressTitle";
import { wrapTitle } from "@/lib/worlds";
import { ReadingTools } from "./ReadingTools";

/** Reading page: help, rules, privacy and responsible play. The headings are listed beside the text. */
export function TextPage({ title, lead, current, search, children }: { label: string; title: string; lead?: React.ReactNode; current?: string; search?: boolean; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Masthead current={current} />
      <main className="tp">
        <PressTitle lines={wrapTitle(title.replace(/\.$/, "")).map((text) => ({ text }))} />
        {lead ? <p className="tp-lead">{lead}</p> : null}
        <div className="tp-grid">
          <ReadingTools search={search} />
          <div className="edge-prose">{children}</div>
        </div>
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

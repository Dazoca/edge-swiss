import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Stepper } from "@/components/raster/Stepper";
import { Button } from "@/components/raster/Button";

export const metadata = { title: "My entries — Edge Swiss" };

export default function EntriesPage() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} My entries"}</MetaLabel>
          <MetaLabel>N°042 · Volkswagen Polo GTI</MetaLabel>
        </div>

        <h1 className="mt-8 max-w-[22ch] font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          Where your tickets stand
        </h1>

        <div className="mt-12 max-w-[720px]">
          <Stepper steps={["Entered", "Open", "Judging", "Result"]} current={1} />
        </div>

        <div className="mt-10 max-w-[720px] border-t border-rule">
          <div className="flex items-baseline justify-between border-b border-rule py-4">
            <div>
              <MetaLabel>Ticket N°000418</MetaLabel>
              <p className="mt-1 font-display text-[28px] leading-[1.1] tracking-[-0.02em]">
                Pick at X 2,296 / Y 1,063
              </p>
            </div>
            <MetaLabel>Locked · payment confirmed</MetaLabel>
          </div>
          <div className="flex items-baseline justify-between border-b border-rule py-4">
            <div>
              <MetaLabel>Ticket N°000419</MetaLabel>
              <p className="mt-1 font-display text-[28px] leading-[1.1] tracking-[-0.02em]">
                Pick at X 1,840 / Y 1,201
              </p>
            </div>
            <MetaLabel>Locked · payment confirmed</MetaLabel>
          </div>
        </div>

        <div className="mt-10">
          <Button href="/play/polo-gti-n042" variant="ghost">
            Place another pick →
          </Button>
        </div>

        <p className="mt-10 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
          Locked tickets cannot be edited or deleted. Each locked pick is written to the append-only
          entry ledger, and the ledger&apos;s head hash is published when the competition closes.
        </p>
      </main>
    </div>
  );
}

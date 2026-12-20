import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";

export const metadata = { title: "Admin — Edge Swiss", robots: { index: false } };

export default function AdminPage() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} Admin console"}</MetaLabel>
          <MetaLabel>Role-gated · noindex</MetaLabel>
        </div>
        <h1 className="mt-8 font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          Back office
        </h1>
        <div className="mt-10 max-w-[620px]">
          <SpecTable
            rows={[
              { label: "Competitions", value: "Create · schedule · images · prices" },
              { label: "Prizes", value: "3 on the board" },
              { label: "Entries", value: "Ledger view · void with reason" },
              { label: "Judging", value: "Assign judges · consensus · ranking" },
              { label: "Winners", value: "Verification · choice · fulfilment" },
              { label: "Draws", value: "Seed commitment · reveal" },
              { label: "Audit log", value: "Append-only" },
            ]}
          />
        </div>
      </main>
    </div>
  );
}

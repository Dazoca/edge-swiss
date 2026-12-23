import Link from "next/link";
import { supabaseService } from "@/lib/supabase-server";
import { fromDb } from "@/lib/rewards";
import { RewardsAdmin } from "@/components/admin/RewardsAdmin";

export const metadata = { title: "Rewards — Edge Swiss Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// TODO(auth): admin auth deferred by owner (same as the rest of /admin). Gate before launch.
export default async function RewardsAdminPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const sb = supabaseService();
  const [{ data: s }, { data: totals }] = await Promise.all([
    sb.from("rewards_settings").select("*").eq("id", true).maybeSingle(),
    sb.from("points_ledger").select("delta, reason"),
  ]);
  const t = (totals ?? []) as { delta: number; reason: string }[];
  const issued = t.filter((r) => r.delta > 0 && !["redeem_reversal"].includes(r.reason)).reduce((a, r) => a + r.delta, 0);
  const outstanding = t.reduce((a, r) => a + r.delta, 0);
  const redeemed = -t.filter((r) => r.reason === "redeem" || r.reason === "redeem_reversal").reduce((a, r) => a + r.delta, 0);
  const settings = fromDb(s);
  const { email } = await searchParams;
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Rewards</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="font-display text-[48px] font-medium leading-[0.92] tracking-[-0.045em] mb-2">Rewards</h1>
        <p className="text-ink-muted mb-8 text-[15px]">Points with a rand value, used as a discount on tickets. The database applies these settings; changes take effect immediately for new awards.</p>
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: "Points issued", value: issued },
            { label: "Points redeemed", value: redeemed },
            { label: "Outstanding liability", value: outstanding, sub: `R${((outstanding * settings.pointValueCents) / 100).toFixed(2)}` },
          ].map((x) => (
            <div key={x.label} className="border border-rule p-5">
              <div className="font-display text-[40px] font-semibold leading-none tracking-[-0.04em] tabular">{x.value.toLocaleString("en-ZA")}</div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">{x.label}{x.sub ? ` · ${x.sub}` : ""}</div>
            </div>
          ))}
        </div>
        <RewardsAdmin initial={settings} initialEmail={email ?? ""} />
      </main>
    </div>
  );
}

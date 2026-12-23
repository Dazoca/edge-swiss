import { AdminWho } from "@/components/admin/AdminWho";
import Link from "next/link";
import { PrizeEditForm } from "@/components/admin/PrizeEditForm";

export const metadata = { title: "New prize — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
export default async function NewPrizePage() {

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center gap-3">
        <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
        <span className="text-rule">|</span>
        <Link href="/admin/prizes" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">Prizes</Link>
        <span className="text-rule">|</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink truncate">New prize</span>
        <span className="ml-auto"><AdminWho /></span>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="mb-8 font-display text-[40px] font-medium leading-none tracking-[-0.03em]">New prize</h1>
        <PrizeEditForm />
      </main>
    </div>
  );
}

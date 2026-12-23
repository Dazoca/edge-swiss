import { AdminWho } from "@/components/admin/AdminWho";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseService } from "@/lib/supabase-server";
import { toForm } from "@/lib/admin/prize-row";
import { PrizeEditForm } from "@/components/admin/PrizeEditForm";

export const metadata = { title: "Edit prize — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
export default async function EditPrizePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data } = await supabaseService().from("prizes").select("*").eq("slug", slug).maybeSingle();
  if (!data) notFound();
  const prize = toForm(data);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center gap-3">
        <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
        <span className="text-rule">|</span>
        <Link href="/admin/prizes" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">Prizes</Link>
        <span className="text-rule">|</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink truncate">{prize.brand} {prize.model}</span>
        <span className="ml-auto"><AdminWho /></span>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="mb-8 font-display text-[40px] font-medium leading-none tracking-[-0.03em]">{prize.brand} {prize.model}</h1>
        <PrizeEditForm prize={prize} />
      </main>
    </div>
  );
}

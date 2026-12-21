import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrize } from "@/lib/data";
import { PrizeEditForm } from "@/components/admin/PrizeEditForm";

export const metadata = { title: "Edit Prize — Admin", robots: { index: false } };

export default async function AdminPrizeEditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prize = await getPrize(slug);
  if (!prize) notFound();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center gap-3">
        <Link href="/admin/prizes" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Prizes</Link>
        <span className="text-rule">|</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">{prize.brand} {prize.model}</span>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="font-display text-[40px] font-medium leading-none tracking-[-0.03em] mb-8">
          {prize.brand} {prize.model}
        </h1>
        <PrizeEditForm prize={prize} />
      </main>
    </div>
  );
}

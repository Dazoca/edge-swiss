import Link from "next/link";
import { catalogue } from "@/lib/data";

export const metadata = { title: "Prizes — Admin", robots: { index: false } };

export default async function AdminPrizesPage() {
  const { prizes } = await catalogue();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center gap-3">
        <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
        <span className="text-rule">|</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Prizes</span>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-end justify-between mb-8">
          <h1 className="font-display text-[40px] font-medium leading-none tracking-[-0.03em]">Prizes</h1>
        </div>

        <div className="divide-y divide-rule border-t-2 border-ink">
          {prizes.map((prize) => {
            const heroImage = prize.images?.[0] ?? prize.image;
            const imageCount = prize.images?.length ?? (prize.image && prize.image.length > 10 ? 1 : 0);
            return (
              <div key={prize.slug} className="flex items-center gap-5 py-4">
                <div className="w-20 h-14 shrink-0 overflow-hidden border border-rule bg-rule/20">
                  {heroImage && heroImage.length > 10 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={heroImage} alt={`${prize.brand} ${prize.model}`} className="w-full h-full object-cover grayscale" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="font-mono text-[9px] text-ink-faint">No image</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-medium leading-none truncate">{prize.brand} {prize.model}</div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                    {prize.category} · {prize.bodyType} · R{(prize.rrpCents / 100).toLocaleString("en-ZA")}
                  </div>
                </div>

                <div className="shrink-0 font-mono text-[10px] text-ink-muted">
                  {imageCount === 0
                    ? <span className="text-signal">No photos</span>
                    : `${imageCount} photo${imageCount !== 1 ? "s" : ""}`}
                </div>

                <Link
                  href={`/admin/prizes/${prize.slug}`}
                  className="shrink-0 border border-rule px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted hover:border-ink hover:text-ink transition-colors"
                >
                  Edit →
                </Link>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

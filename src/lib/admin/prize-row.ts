export type AdminPrizeForm = {
  id?: string; slug: string; brand: string; model: string; bodyType: string; category: string;
  rrpCents: number; cashAlternativeCents: number; cashAlternativePct: number;
  description: string; fieldWord: string; fieldTone: string; images: string[]; archivedAt: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toForm(r: any): AdminPrizeForm {
  return {
    id: r.id, slug: r.slug, brand: r.brand ?? "", model: r.model ?? "", bodyType: r.body_type ?? "",
    category: r.category ?? "car", rrpCents: Number(r.rrp_cents ?? 0),
    cashAlternativeCents: Number(r.cash_alternative_cents ?? 0), cashAlternativePct: Number(r.cash_alternative_pct ?? 80),
    description: r.description ?? "", fieldWord: r.field_word ?? "", fieldTone: r.field_tone ?? "",
    images: Array.isArray(r.images) ? r.images : [], archivedAt: r.archived_at ?? null,
  };
}

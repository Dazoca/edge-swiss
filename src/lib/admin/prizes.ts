import { adminAudit, adminFor } from "@/lib/admin-auth";
import type { SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/admin/competitions";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
// Before launch, gate every /admin page and /api/admin route behind an admin session check.

export const PRIZE_BUCKET = "prize-images";
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const IMAGE_TYPES = ["image/png", "image/jpeg"] as const;
export const CATEGORIES = ["car", "gold", "tech", "travel", "watch", "art", "cash", "luxury"] as const;
export const TONES = ["cobalt", "lilac", "ink", "lime", "signal"] as const;

export type PrizeInput = {
  slug?: string; brand?: string; model?: string; bodyType?: string; category?: string;
  rrpCents?: number; cashAlternativeCents?: number; cashAlternativePct?: number;
  description?: string; fieldWord?: string; fieldTone?: string; images?: string[];
};

/** Validate and normalise a create/update payload into a DB row. */
export function validate(input: PrizeInput): { error: string } | { row: Record<string, unknown> } {
  const brand = (input.brand ?? "").trim();
  const model = (input.model ?? "").trim();
  if (!brand) return { error: "Brand is required" };
  if (!model) return { error: "Model is required" };
  const slug = slugify(input.slug?.trim() || `${brand} ${model}`);
  if (!slug) return { error: "Slug is required" };
  const category = input.category ?? "car";
  if (!(CATEGORIES as readonly string[]).includes(category)) return { error: `Invalid category: ${category}` };
  const rrp = Math.round(Number(input.rrpCents));
  if (!Number.isFinite(rrp) || rrp <= 0) return { error: "Prize value must be more than 0" };
  const pct = Math.round(Number(input.cashAlternativePct ?? 80));
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) return { error: "Cash alternative % must be 0–100" };
  const cashRaw = input.cashAlternativeCents;
  const cash = cashRaw === undefined || cashRaw === null || Number.isNaN(Number(cashRaw)) ? Math.round((rrp * pct) / 100) : Math.round(Number(cashRaw));
  if (!Number.isFinite(cash) || cash < 0) return { error: "Cash alternative must be 0 or more" };
  const tone = (input.fieldTone ?? "").trim();
  if (tone && !(TONES as readonly string[]).includes(tone)) return { error: `Invalid colour: ${tone}` };
  const images = Array.from(new Set((input.images ?? []).filter((u) => typeof u === "string" && u.trim())));
  for (const u of images) if (!/^(https:\/\/|\/)/.test(u)) return { error: "Invalid image URL" };
  return {
    row: {
      slug, brand, model, category,
      body_type: (input.bodyType ?? "").trim() || null,
      rrp_cents: rrp, cash_alternative_cents: cash, cash_alternative_pct: pct,
      description: (input.description ?? "").trim(),
      field_word: (input.fieldWord ?? "").trim().toUpperCase() || null,
      field_tone: tone || null,
      images,
    },
  };
}

/** Bucket path for a public prize-images URL, or null for anything else (e.g. seeded /prizes/*.jpg). */
export function storagePath(url: string): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prefix = `${base}/storage/v1/object/public/${PRIZE_BUCKET}/`;
  if (!base || !url.startsWith(prefix)) return null;
  return decodeURIComponent(url.slice(prefix.length).split("?")[0]);
}

export async function removeFiles(db: SupabaseClient, urls: string[]) {
  const paths = urls.map(storagePath).filter((p): p is string => !!p);
  if (!paths.length) return;
  const { error } = await db.storage.from(PRIZE_BUCKET).remove(paths);
  if (error) console.error("prize-images remove failed", error);
}

/** Real file type from the first bytes (PNG / JPEG signatures). */
export function sniff(b: Uint8Array): "image/png" | "image/jpeg" | null {
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "image/png";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  return null;
}

export async function snapshot(db: SupabaseClient, id: string) {
  const { data } = await db.from("prizes").select("*, competition_prizes(competition_id)").eq("id", id).maybeSingle();
  return data;
}

export async function audit(db: SupabaseClient, req: Request, action: string, entityId: string | null, before: unknown, after: unknown) {
  await adminAudit(db, req, action, entityId, after ?? before);
  const { error } = await db.from("audit_log").insert({
    actor_user_id: adminFor(req)?.id ?? null,
    action, entity: "prize", entity_id: entityId, before, after,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    user_agent: req.headers.get("user-agent"),
  });
  if (error) console.error("audit_log insert failed", error);
}

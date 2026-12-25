import { cache } from "react";
import { FIXTURE_OFFERS, FIXTURE_PERIOD, PRIZES } from "./store";
import type { Offer, Period, Prize } from "./types";
import { parseTiers } from "@/lib/discount";
import { uploadedImages } from "@/lib/brand";
import { isStudioPrize } from "@/lib/studio";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** URL for game_images.public_image_path (seeded rows use site paths like /prizes/x.jpg). */
function gameImageUrl(path: string): string {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${URL}/storage/v1/object/public/game-images/${path}`;
}

/**
 * What the public site sells: the ACTIVE competition period (null when none is live) and the prizes
 * on offer in it, each with its own ticket price. `prizes` is the full (unarchived) prize catalogue.
 */
export type Catalogue = { prizes: Prize[]; period: Period | null; offers: Offer[]; source: "database" | "fixtures" };

async function rest<T>(path: string): Promise<T[]> {
  const res = await fetch(`${URL}/rest/v1/${path}`, {
    headers: { apikey: KEY as string },
    next: { revalidate: 60, tags: ["catalogue"] },
  });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

type PrizeRow = {
  id: string; slug: string; brand: string; model: string; body_type: string | null; category: string;
  rrp_cents: number; cash_alternative_cents: number; cash_alternative_pct: number; images: string[]; description: string;
  field_word: string | null; field_tone: string | null;
};
type PeriodRow = {
  id: string; number: string; slug: string; title: string | null; lane: string; status: string; opens_at: string; closes_at: string;
  max_paid_tickets_per_person: number; game_type: string; rules_version: string; discount_tiers?: unknown;
};
type LinkRow = { prize_id: string; ticket_price_cents: number; max_paid_tickets_per_person: number | null; sort_order: number };

/**
 * Read from Supabase with the publishable key (read-only by row level security), refreshed every minute.
 * Falls back to the fixtures only when the database is not configured or not reachable.
 */
export const catalogue = cache(async (): Promise<Catalogue> => {
  const fixtures: Catalogue = { prizes: PRIZES, period: FIXTURE_PERIOD, offers: FIXTURE_OFFERS, source: "fixtures" };
  if (!URL || !KEY) return fixtures;
  try {
    const [prizeRows, live] = await Promise.all([
      // Archived prizes are hidden from the public site.
      rest<PrizeRow>("prizes?select=*&archived_at=is.null"),
      // At most one live period (enforced by a unique index).
      rest<PeriodRow>("competitions?select=*&status=eq.live&archived_at=is.null&limit=1"),
    ]);
    if (prizeRows.length === 0) return fixtures;

    const prizes: Prize[] = prizeRows.map((p) => ({
      slug: p.slug,
      brand: p.brand,
      model: p.model,
      bodyType: p.body_type ?? "",
      category: p.category as Prize["category"],
      rrpCents: Number(p.rrp_cents),
      cashAlternativeCents: Number(p.cash_alternative_cents),
      cashAlternativePct: p.cash_alternative_pct,
      description: p.description,
      image: p.images?.[0] ?? "",
      images: p.images ?? [],
      fieldWord: p.field_word ?? undefined,
      fieldTone: (p.field_tone ?? undefined) as Prize["fieldTone"],
    }));

    const c = live[0];
    if (!c) return { prizes, period: null, offers: [], source: "database" };

    const [links, images, counts] = await Promise.all([
      rest<LinkRow>(`competition_prizes?select=prize_id,ticket_price_cents,max_paid_tickets_per_person,sort_order&competition_id=eq.${c.id}`),
      rest<{ public_image_path: string; width_px: number; height_px: number; mobile_focus_x: number | null; mobile_focus_y: number | null }>(`game_images_public?select=public_image_path,width_px,height_px,mobile_focus_x,mobile_focus_y&competition_id=eq.${c.id}`),
      rest<{ prize_id: string; tickets_sold: number }>(`prize_ticket_counts?select=prize_id,tickets_sold&competition_id=eq.${c.id}`),
    ]);
    const img = images[0];
    const period: Period = {
      slug: c.slug,
      number: c.number,
      title: c.title || `Competition ${c.number}`,
      lane: c.lane as Period["lane"],
      status: c.status as Period["status"],
      opensAt: c.opens_at,
      closesAt: c.closes_at,
      gameType: c.game_type,
      rulesVersion: c.rules_version,
      maxPaidTicketsPerPerson: c.max_paid_tickets_per_person,
      discountTiers: parseTiers(c.discount_tiers),
      ticketsSold: counts.reduce((a, n) => a + n.tickets_sold, 0),
      imageWidth: img?.width_px ?? 3200,
      imageHeight: img?.height_px ?? 2133,
      gameImage: img ? gameImageUrl(img.public_image_path) : undefined,
      mobileFocus: img && img.mobile_focus_x != null && img.mobile_focus_y != null ? { x: img.mobile_focus_x, y: img.mobile_focus_y } : null,
    };
    const byId = new Map(prizeRows.map((p) => [p.id, p]));
    const offers: Offer[] = [...links]
      .sort((a, b) => a.sort_order - b.sort_order)
      .flatMap((l) => {
        const p = byId.get(l.prize_id);
        if (!p) return [];
        // Studio-hero rule: the live catalogue lists only prizes shot on seamless.
        if (!isStudioPrize(uploadedImages(p.images)[0])) return [];
        return [{
          slug: p.slug,
          prizeSlug: p.slug,
          prizeId: p.id,
          periodSlug: period.slug,
          number: period.number,
          status: period.status,
          ticketPriceCents: Number(l.ticket_price_cents),
          maxPaidTicketsPerPerson: Math.min(l.max_paid_tickets_per_person ?? period.maxPaidTicketsPerPerson, period.maxPaidTicketsPerPerson),
          opensAt: period.opensAt,
          closesAt: period.closesAt,
          ticketsSold: counts.find((n) => n.prize_id === p.id)?.tickets_sold ?? 0,
          imageWidth: period.imageWidth,
          imageHeight: period.imageHeight,
          gameImage: period.gameImage,
          mobileFocus: period.mobileFocus,
        }];
      });
    return { prizes, period, offers, source: "database" };
  } catch (e) {
    console.error("catalogue: database read failed, using fixtures", e);
    return fixtures;
  }
});

export async function listPrizes(): Promise<Prize[]> {
  return (await catalogue()).prizes;
}

/** The active competition period, or null when none is live. */
export async function activePeriod(): Promise<Period | null> {
  return (await catalogue()).period;
}

/** The prizes on offer in the active period. */
export async function listOffers(): Promise<Offer[]> {
  return (await catalogue()).offers;
}

export async function getOffer(prizeSlug: string): Promise<Offer | undefined> {
  return (await catalogue()).offers.find((o) => o.prizeSlug === prizeSlug);
}

export async function getPrize(slug: string): Promise<Prize | undefined> {
  return (await catalogue()).prizes.find((p) => p.slug === slug);
}

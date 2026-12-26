import type { SupabaseClient } from "@supabase/supabase-js";
import { loadCompetition, loadResult } from "./judging";
import { FULFILMENT, PRIZE_CHOICE, VERIFICATION, publishBlockers, shortName, type WinnerForm, type WinnerView } from "./winners-types";

export const WINNER_BUCKET = "winner-images"; // public: photos shown on the published result
export const WINNER_STATUSES = ["verifying", "published"] as const;

/** Bucket path for a public winner-images URL, or null for anything else. */
export function winnerStoragePath(url: string): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prefix = `${base}/storage/v1/object/public/${WINNER_BUCKET}/`;
  if (!base || !url.startsWith(prefix)) return null;
  return decodeURIComponent(url.slice(prefix.length).split("?")[0]);
}

export async function removeWinnerFiles(db: SupabaseClient, urls: string[]) {
  const paths = urls.map(winnerStoragePath).filter((p): p is string => !!p);
  if (!paths.length) return;
  const { error } = await db.storage.from(WINNER_BUCKET).remove(paths);
  if (error) console.error("winner-images remove failed", error);
}

export async function loadWinner(db: SupabaseClient, competitionId: string) {
  const { data } = await db.from("winners").select("*").eq("competition_id", competitionId).maybeSingle();
  return data as Record<string, any> | null;
}

function formFrom(w: Record<string, any> | null, fallbackName: string): WinnerForm {
  return {
    displayName: w?.display_name || fallbackName,
    headline: w?.headline ?? "",
    story: w?.story ?? "",
    town: w?.town ?? "",
    consent: !!w?.publicity_consent,
    photos: Array.isArray(w?.photos) ? w!.photos : [],
    videoUrl: w?.video_url ?? "",
    videoPoster: w?.video_poster ?? "",
    videoCaption: w?.video_caption ?? "",
    verificationStatus: w?.verification_status ?? "pending",
    prizeChoice: w?.prize_choice ?? null,
    fulfilmentStatus: w?.fulfilment_status ?? "pending",
    notes: w?.notes ?? "",
  };
}

/** Winner panel data; null unless the result is confirmed and the competition is verifying/published. */
export async function winnerView(db: SupabaseClient, competitionId: string): Promise<WinnerView | null> {
  const [comp, result] = await Promise.all([loadCompetition(db, competitionId), loadResult(db, competitionId)]);
  if (!comp || !result || (result as any).status !== "confirmed") return null;
  if (!(WINNER_STATUSES as readonly string[]).includes(comp.status)) return null;
  const r = result as Record<string, any>;
  const { data: t } = r.winning_ticket_id
    ? await db.from("tickets").select("id, number, pick_x, pick_y, locked_at, user_id").eq("id", r.winning_ticket_id).maybeSingle()
    : { data: null };
  const { data: u } = t?.user_id
    ? await db.from("users").select("id, first_name, last_name, email, phone, publicity_consent").eq("id", t.user_id).maybeSingle()
    : { data: null };
  const { data: pz } = r.prize_id ? await db.from("prizes").select("id, brand, model").eq("id", r.prize_id).maybeSingle() : { data: null };
  const w = await loadWinner(db, competitionId);
  const form = formFrom(w, shortName(u?.first_name, u?.last_name));
  return {
    competitionId,
    competitionStatus: comp.status,
    slug: comp.slug,
    publishedAt: r.published_at,
    prize: pz ? { id: pz.id, name: `${pz.brand} ${pz.model}` } : null,
    ticket: t ? { id: t.id, number: t.number, pickX: Number(t.pick_x), pickY: Number(t.pick_y), lockedAt: t.locked_at } : null,
    player: u ? { id: u.id, name: [u.first_name, u.last_name].filter(Boolean).join(" ") || "(no name)", email: u.email, phone: u.phone, publicityConsent: !!u.publicity_consent } : null,
    judged: { x: Number(r.judged_x), y: Number(r.judged_y) },
    distance: r.distance_px === null ? null : Number(r.distance_px),
    form,
    saved: !!w,
    missing: w ? publishBlockers(formFrom(w, "")) : ["Save the winner details first"],
  };
}

const clip = (s: unknown, n: number) => (typeof s === "string" ? s.trim().slice(0, n) : "");

export function validateWinner(input: Partial<WinnerForm>): { error: string } | { row: Record<string, unknown> } {
  const photos = Array.isArray(input.photos) ? input.photos : [];
  if (photos.length > 20) return { error: "At most 20 photos" };
  if (photos.some((u) => typeof u !== "string" || !winnerStoragePath(u))) return { error: "Photos must be uploaded winner images" };
  if (!(VERIFICATION as readonly string[]).includes(input.verificationStatus ?? "")) return { error: "Invalid verification status" };
  if (input.prizeChoice !== null && input.prizeChoice !== undefined && !(PRIZE_CHOICE as readonly string[]).includes(input.prizeChoice)) return { error: "Invalid prize choice" };
  if (!(FULFILMENT as readonly string[]).includes(input.fulfilmentStatus ?? "")) return { error: "Invalid fulfilment status" };
  if (input.fulfilmentStatus === "cash_paid" && input.prizeChoice !== "cash") return { error: "Cash paid needs the cash alternative chosen" };
  if (input.fulfilmentStatus === "delivered" && input.prizeChoice !== "prize") return { error: "Delivered needs the prize chosen" };
  return {
    row: {
      display_name: clip(input.displayName, 60),
      headline: clip(input.headline, 160),
      story: clip(input.story, 3000),
      town: clip(input.town, 80),
      publicity_consent: input.consent === true,
      photos: [...new Set(photos)],
      video_url: typeof input.videoUrl === "string" ? clip(input.videoUrl, 500) : "",
      video_poster: typeof input.videoPoster === "string" ? clip(input.videoPoster, 500) : "",
      video_caption: clip(input.videoCaption, 200),
      verification_status: input.verificationStatus,
      prize_choice: input.prizeChoice ?? null,
      fulfilment_status: input.fulfilmentStatus,
      notes: clip(input.notes, 3000),
    },
  };
}

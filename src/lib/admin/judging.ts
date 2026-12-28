import { adminAudit, adminFor } from "@/lib/admin-auth";
import type { SupabaseClient } from "@supabase/supabase-js";
import { judge, JUDGES_PER_COMPETITION, type JudgingOutcome, type Mark, type TicketPick, wonPrizeId } from "@/lib/judging";

// TODO(auth): admin and judge routes are deliberately unauthenticated for now (owner decision).
// Before launch, gate /admin/judging and /api/admin/judging behind admin / judge sessions, and tie
// judge_marks.judge_user_id to the signed-in judge instead of a typed slot + name.

export const GAME_BUCKET = "game-images"; // public: the ball-removed image players and judges see
export const ANSWER_BUCKET = "game-answers"; // private: held the legacy answer image; now only ranking CSV snapshots
export const GAME_IMAGE_MAX_BYTES = 25 * 1024 * 1024;
export const JUDGING_STATUSES = ["closed", "judging", "verifying", "published"] as const;
/** Marks may be placed / reset / re-run only while the competition is in one of these. */
export const OPEN_FOR_MARKS = ["closed", "judging"] as const;

/** Width/height from a PNG (IHDR) or JPEG (SOFn) header. */
export function imageSize(b: Uint8Array): { width: number; height: number } | null {
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return { width: v.getUint32(16), height: v.getUint32(20) };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      const len = (b[i + 2] << 8) | b[i + 3];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { height: (b[i + 5] << 8) | b[i + 6], width: (b[i + 7] << 8) | b[i + 8] };
      }
      i += 2 + len;
    }
  }
  return null;
}

export async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(h)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** URL for a game_images.public_image_path (seeded rows use site paths like /prizes/x.jpg). */
export function publicImageUrl(path: string): string {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${GAME_BUCKET}/${path}`;
}

export async function audit(db: SupabaseClient, req: Request, action: string, entity: string, entityId: string | null, before: unknown, after: unknown) {
  await adminAudit(db, req, action, entity + (entityId ? ":" + entityId : ""), after ?? before);
  const { error } = await db.from("audit_log").insert({
    actor_user_id: adminFor(req)?.id ?? null,
    action, entity, entity_id: entityId, before, after,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    user_agent: req.headers.get("user-agent"),
  });
  if (error) console.error("audit_log insert failed", error);
}

export type MarkRow = { id: string; competition_id: string; judge_slot: number; judge_name: string | null; x: number; y: number; marked_at: string };

export async function loadCompetition(db: SupabaseClient, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.from("competitions").select("id, number, slug, title, status, closes_at").eq("id", id).maybeSingle();
  return data as { id: string; number: string; slug: string; title: string | null; status: string; closes_at: string } | null;
}

export async function loadGameImage(db: SupabaseClient, competitionId: string) {
  const { data } = await db.from("game_images").select("*").eq("competition_id", competitionId).maybeSingle();
  return data as null | { id: string; competition_id: string; public_image_path: string; width_px: number; height_px: number; sha256_public: string | null; mobile_focus_x: number | null; mobile_focus_y: number | null; judges_x: number | null; judges_y: number | null };
}

export async function loadMarks(db: SupabaseClient, competitionId: string): Promise<MarkRow[]> {
  const { data, error } = await db.from("judge_marks").select("id, competition_id, judge_slot, judge_name, x, y, marked_at").eq("competition_id", competitionId).order("judge_slot");
  if (error) throw new Error(error.message);
  return (data ?? []) as MarkRow[];
}

export async function loadResult(db: SupabaseClient, competitionId: string) {
  const { data } = await db.from("results").select("*").eq("competition_id", competitionId).maybeSingle();
  return data as null | Record<string, unknown> & { id: string; status: string; winning_ticket_id: string | null; tie_break_stage: string };
}

async function loadTickets(db: SupabaseClient, competitionId: string): Promise<TicketPick[]> {
  const out: TicketPick[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("tickets").select("id, number, user_id, pick_x, pick_y, locked_at, voided, prize_id").eq("competition_id", competitionId).order("id").range(from, from + 999);
    if (error) throw new Error(error.message);
    for (const t of data ?? []) out.push({ id: t.id, number: t.number, userId: t.user_id, x: t.pick_x, y: t.pick_y, lockedAt: t.locked_at, voided: t.voided, prizeId: t.prize_id });
    if (!data || data.length < 1000) break;
  }
  return out;
}

export type PeriodPrize = { id: string; slug: string; name: string; priceCents: number; tickets: number };

/** The prizes in a competition period, with their ticket price and (non-voided) ticket count. */
export async function loadPeriodPrizes(db: SupabaseClient, competitionId: string): Promise<PeriodPrize[]> {
  const [{ data: links, error }, { data: counts }] = await Promise.all([
    db.from("competition_prizes").select("prize_id, ticket_price_cents, sort_order, prizes(slug, brand, model)").eq("competition_id", competitionId).order("sort_order"),
    db.from("prize_ticket_counts").select("prize_id, tickets_sold").eq("competition_id", competitionId),
  ]);
  if (error) throw new Error(error.message);
  return (links ?? []).map((l: any) => ({
    id: l.prize_id,
    slug: l.prizes?.slug ?? "",
    name: `${l.prizes?.brand ?? ""} ${l.prizes?.model ?? ""}`.trim(),
    priceCents: Number(l.ticket_price_cents),
    tickets: (counts ?? []).find((c: any) => c.prize_id === l.prize_id)?.tickets_sold ?? 0,
  }));
}

/** Run the calculation on the current marks + tickets. Throws unless all 5 marks are in. */
export async function runJudging(db: SupabaseClient, competitionId: string): Promise<JudgingOutcome> {
  const marks = await loadMarks(db, competitionId);
  if (marks.length !== JUDGES_PER_COMPETITION) throw new Error(`${marks.length} of ${JUDGES_PER_COMPETITION} marks in`);
  const tickets = await loadTickets(db, competitionId);
  return judge(marks.map((m): Mark => ({ x: m.x, y: m.y, slot: m.judge_slot })), tickets);
}

/** Provisional results row for an outcome (never public: status provisional, published_at null). */
export function resultRow(competitionId: string, o: JudgingOutcome) {
  return {
    competition_id: competitionId,
    status: "provisional",
    winning_ticket_id: o.winner?.id ?? null,
    // The prize won is the prize the winning ticket was bought for.
    prize_id: wonPrizeId(o),
    distance_px: o.winner ? Number(o.winner.distance.toFixed(4)) : null,
    tie_break_stage: o.tieBreakStage,
    judged_x: Number(o.judged.x.toFixed(4)),
    judged_y: Number(o.judged.y.toFixed(4)),
    ticket_count: o.ranking.length,
    ranking: { top: o.ranking.slice(0, 10), tied: o.tied.map((t) => t.id), needsPanelVote: o.needsPanelVote, excluded: o.excluded },
    computed_at: new Date().toISOString(),
    confirmed_at: null, confirmed_by: null, ranking_snapshot_path: null, ranking_sha256: null, published_at: null,
  };
}

/** Compute and upsert the provisional result. Refuses once confirmed. */
export async function computeProvisional(db: SupabaseClient, competitionId: string) {
  const before = await loadResult(db, competitionId);
  if (before?.status === "confirmed") throw new Error("Result already confirmed");
  const outcome = await runJudging(db, competitionId);
  const { error } = await db.from("results").upsert(resultRow(competitionId, outcome), { onConflict: "competition_id" });
  if (error) throw new Error(error.message);
  return { before, after: await loadResult(db, competitionId), outcome };
}

/**
 * Everything the admin / judge pages need. Mark coordinates are withheld until all 5 marks are in,
 * so no judge can see another judge's mark first.
 */
export async function judgingView(db: SupabaseClient, id: string): Promise<import("./judging-types").JudgingView | null> {
  const comp = await loadCompetition(db, id);
  if (!comp) return null;
  const [img, marks, result, tickets, prizes] = await Promise.all([
    loadGameImage(db, comp.id), loadMarks(db, comp.id), loadResult(db, comp.id),
    db.from("tickets").select("id", { count: "exact", head: true }).eq("competition_id", comp.id),
    loadPeriodPrizes(db, comp.id),
  ]);
  const prizeName = (id: string | null | undefined) => (id ? prizes.find((p) => p.id === id)?.name ?? "Unknown prize" : null);
  const complete = marks.length === JUDGES_PER_COMPETITION;
  const r = result as null | Record<string, any>;

  // Player names for the top picks: results.ranking.top holds ticket ids, so look the
  // tickets up and join their user's name and email.
  const topIds: string[] = (r?.ranking?.top ?? []).map((t: { id: string }) => t.id);
  const names = await playerNamesFor(db, topIds);
  const top = (r?.ranking?.top ?? []).map((t: Record<string, unknown>) => ({
    id: t.id as string, number: t.number as string, x: t.x as number, y: t.y as number,
    distance: t.distance as number, rank: t.rank as number, lockedAt: (t.lockedAt as string | null) ?? null,
    prizeId: (t.prizeId as string | null) ?? null, prizeName: prizeName(t.prizeId as string | null),
    ...names.get(t.id as string) ?? { playerName: null, playerEmail: null },
  })) as import("./judging-types").JudgingPick[];

  // The aggregate: the mean of the five marks, and how tight the panel is (mean spread).
  const valid = marks.filter((m) => Number.isFinite(m.x) && Number.isFinite(m.y));
  const aggregate = complete && valid.length === JUDGES_PER_COMPETITION
    ? (() => {
        const x = valid.reduce((s, m) => s + m.x, 0) / valid.length;
        const y = valid.reduce((s, m) => s + m.y, 0) / valid.length;
        const spread = valid.reduce((s, m) => s + Math.hypot(m.x - x, m.y - y), 0) / valid.length;
        return { x, y, spread };
      })()
    : null;
  const closest = r?.winning_ticket_id ? top.find((t) => t.id === r.winning_ticket_id) ?? null : null;

  return {
    competition: { id: comp.id, number: comp.number, title: comp.title, slug: comp.slug, status: comp.status, closesAt: comp.closes_at },
    image: img ? { src: publicImageUrl(img.public_image_path), width: img.width_px, height: img.height_px, sha256: img.sha256_public, focus: img.mobile_focus_x != null && img.mobile_focus_y != null ? { x: img.mobile_focus_x, y: img.mobile_focus_y } : null } : null,
    marks: marks.map((m) => ({ slot: m.judge_slot, name: m.judge_name, markedAt: m.marked_at, ...(complete ? { x: m.x, y: m.y } : {}) })),
    ticketCount: tickets.count ?? 0,
    prizes,
    aggregate,
    closest,
    result: r ? {
      prizeId: r.prize_id ?? null, prizeName: prizeName(r.prize_id),
      status: r.status, judgedX: Number(r.judged_x), judgedY: Number(r.judged_y), ticketCount: r.ticket_count ?? 0,
      distance: r.distance_px === null ? null : Number(r.distance_px), winningTicketId: r.winning_ticket_id, tieBreakStage: r.tie_break_stage,
      needsPanelVote: !!r.ranking?.needsPanelVote, excluded: r.ranking?.excluded ?? 0,
      top,
      computedAt: r.computed_at, confirmedAt: r.confirmed_at, rankingSha256: r.ranking_sha256,
    } : null,
  };
}

/**
 * Map ticket id → the owning member's display name and email. Tickets carry user_id, and
 * users/static profile rows hold first_name / last_name / email. Falls back to the auth
 * email when the profile row is missing.
 */
async function playerNamesFor(db: SupabaseClient, ticketIds: string[]): Promise<Map<string, { playerName: string | null; playerEmail: string | null }>> {
  const out = new Map<string, { playerName: string | null; playerEmail: string | null }>();
  if (ticketIds.length === 0) return out;
  const { data: tk } = await db.from("tickets").select("id, user_id").in("id", ticketIds);
  const userIds = Array.from(new Set((tk ?? []).map((t: { user_id: string }) => t.user_id).filter(Boolean)));
  if (userIds.length === 0) return out;
  const { data: us } = await db.from("users").select("id, first_name, last_name, email").in("id", userIds);
  const byUser = new Map<string, { playerName: string | null; playerEmail: string | null }>();
  for (const u of (us ?? []) as { id: string; first_name: string | null; last_name: string | null; email: string | null }[]) {
    const first = (u.first_name ?? "").trim();
    const last = (u.last_name ?? "").trim();
    // "Bertha M." — first name plus last initial, the convention the admin uses.
    const label = first ? `${first}${last ? ` ${last[0].toUpperCase()}.` : ""}` : last || null;
    byUser.set(u.id, { playerName: label, playerEmail: u.email });
  }
  for (const t of (tk ?? []) as { id: string; user_id: string }[]) {
    const m = byUser.get(t.user_id);
    if (m) out.set(t.id, m);
  }
  return out;
}

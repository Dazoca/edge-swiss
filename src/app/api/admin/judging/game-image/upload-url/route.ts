import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { IMAGE_TYPES } from "@/lib/admin/prizes";
import { ANSWER_BUCKET, GAME_BUCKET, GAME_IMAGE_MAX_BYTES, loadCompetition } from "@/lib/admin/judging";

/**
 * Step 1 of a game image upload: hand out a signed upload URL for the ball-removed image (public bucket)
 * or the answer image with the ball (private bucket). Step 2 is /game-image/save.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId, kind, type, size } = (await req.json()) as { competitionId?: string; kind?: string; type?: string; size?: number };
    const db = supabaseService();
    const comp = await loadCompetition(db, competitionId ?? "");
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    if (kind !== "public" && kind !== "answer") return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
    if (!(IMAGE_TYPES as readonly string[]).includes(type ?? "")) return NextResponse.json({ error: "Only PNG and JPEG images are allowed" }, { status: 400 });
    if (!size || size > GAME_IMAGE_MAX_BYTES) return NextResponse.json({ error: "Images must be 25 MB or smaller" }, { status: 400 });
    const path = `${comp.id}/${crypto.randomUUID()}.${type === "image/png" ? "png" : "jpg"}`;
    const { data, error } = await db.storage.from(kind === "public" ? GAME_BUCKET : ANSWER_BUCKET).createSignedUploadUrl(path);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ path, signedUrl: data.signedUrl });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}

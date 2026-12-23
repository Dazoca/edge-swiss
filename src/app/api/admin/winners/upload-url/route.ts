import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/admin/prizes";
import { WINNER_BUCKET } from "@/lib/admin/winners";
/**
 * Winner photo upload step 1: check declared type/size, return a one-time signed upload URL (winner-images/<competitionId>/<uuid>).
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId, type, size } = (await req.json()) as { competitionId?: string; type?: string; size?: number };
    if (!competitionId || !/^[0-9a-f-]{36}$/.test(competitionId)) return NextResponse.json({ error: "Invalid competition" }, { status: 400 });
    if (!(IMAGE_TYPES as readonly string[]).includes(type ?? "")) return NextResponse.json({ error: "Only PNG and JPEG images are allowed" }, { status: 400 });
    if (!size || size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "Images must be 10 MB or smaller" }, { status: 400 });
    const path = `${competitionId}/${crypto.randomUUID()}.${type === "image/png" ? "png" : "jpg"}`;
    const { data, error } = await supabaseService().storage.from(WINNER_BUCKET).createSignedUploadUrl(path);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ path, signedUrl: data.signedUrl });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}

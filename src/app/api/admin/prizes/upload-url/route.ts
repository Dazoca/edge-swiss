import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, PRIZE_BUCKET } from "@/lib/admin/prizes";

/**
 * Step 1 of a photo upload: check the declared type/size and hand out a one-time signed upload URL,
 * so the browser sends the file straight to storage (Vercel caps function bodies at ~4.5 MB).
 * Step 2 (/upload-image) checks the real file signature after upload.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { folder, type, size } = (await req.json()) as { folder?: string; type?: string; size?: number };
    if (!folder || !/^[a-z0-9-]{1,80}$/.test(folder)) return NextResponse.json({ error: "Invalid folder" }, { status: 400 });
    if (!(IMAGE_TYPES as readonly string[]).includes(type ?? "")) return NextResponse.json({ error: "Only PNG and JPEG images are allowed" }, { status: 400 });
    if (!size || size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "Images must be 10 MB or smaller" }, { status: 400 });
    const path = `${folder}/${crypto.randomUUID()}.${type === "image/png" ? "png" : "jpg"}`;
    const { data, error } = await supabaseService().storage.from(PRIZE_BUCKET).createSignedUploadUrl(path);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ path, signedUrl: data.signedUrl });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}

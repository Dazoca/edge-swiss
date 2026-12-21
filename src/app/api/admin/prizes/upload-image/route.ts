import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const prizeSlug = form.get("prizeSlug") as string | null;
    if (!file || !prizeSlug) return NextResponse.json({ error: "Missing file or prizeSlug" }, { status: 400 });

    const supabase = supabaseService();
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${prizeSlug}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("prize-images")
      .upload(path, file, { upsert: false, contentType: file.type });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    const { data } = supabase.storage.from("prize-images").getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

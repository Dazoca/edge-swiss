import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { supabaseService } from "@/lib/supabase-server";
import { notifyUsers, pushConfigured } from "@/lib/push/server";

export const dynamic = "force-dynamic";

/** "Send test push to me": every subscription of the signed-in admin. */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  if (!pushConfigured()) return NextResponse.json({ error: "Push not configured (VAPID keys missing)" }, { status: 500 });
  const db = supabaseService();
  const r = await notifyUsers(db, [admin.id], "test", String(Date.now()), { title: "Edge Swiss test notification", body: "Push is working on this device.", url: "/admin" });
  if (r.noSubscription) return NextResponse.json({ error: "No push subscription for your account. Turn on notifications in /account on this device first.", ...r }, { status: 409 });
  return NextResponse.json({ ok: r.sent > 0, ...r });
}

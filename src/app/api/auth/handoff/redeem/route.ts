import { supabaseService } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

/**
 * Redeem a one-time handoff code for a fresh session.
 *
 * Why: on Android/iOS an emailed sign-in link opens in the browser, not the installed
 * app. The browser completes sign-in and mints a code; the app posts it here and gets
 * back a token pair it can use as its own session.
 */
export async function POST(req: Request) {
  let code = "";
  try {
    const body = (await req.json()) as { code?: string };
    code = (body.code ?? "").trim();
  } catch {
    /* fall through to the error below */
  }
  if (!code) {
    return Response.json({ error: "Missing code." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const sb = supabaseService();

  // One use, two-minute life: the RPC marks the code used and returns its owner.
  const { data: userId, error } = await sb.rpc("redeem_handoff_code", { p_code: code });
  if (error || !userId) {
    return Response.json({ error: "That sign-in code has expired. Request a new link." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const { data: userRes, error: userErr } = await sb.auth.admin.getUserById(String(userId));
  if (userErr || !userRes.user?.email) {
    return Response.json({ error: "Account not found." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  // Mint a magic link for the account; the app verifies the token hash to obtain a session.
  const { data: link, error: linkErr } = await sb.auth.admin.generateLink({
    type: "magiclink",
    email: userRes.user.email,
  });
  if (linkErr || !link?.properties?.hashed_token) {
    return Response.json({ error: "Could not complete sign-in." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }

  return Response.json(
    { token_hash: link.properties.hashed_token, email: userRes.user.email },
    { headers: { "Cache-Control": "no-store" } },
  );
}

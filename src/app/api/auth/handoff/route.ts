import { errorResponse, HttpError, requireMember } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

/**
 * Mint a one-time sign-in handoff code for the signed-in member.
 * Used when the app installed on their phone needs the session that was completed in a browser tab.
 */
export async function POST(req: Request) {
  try {
    const me = await requireMember(req);
    const { data, error } = await me.sb.rpc("mint_handoff_code");
    if (error) throw new HttpError(500, "Could not start the handoff.");
    if (!data) throw new HttpError(500, "Could not start the handoff.");
    return Response.json({ code: data }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    ok: true,
    service: "edge-swiss",
    time: new Date().toISOString(),
    database: process.env.DATABASE_URL ? "configured" : "not-configured",
  });
}

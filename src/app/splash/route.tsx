import { ImageResponse } from "next/og";

export const runtime = "edge";

/** The iOS home-screen launch image. One dark splash for every device size. */
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d0d0e",
          color: "#eafff9",
          fontFamily: "Helvetica, Arial, sans-serif",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 96 96" aria-hidden>
          <rect width="60" height="20" fill="#eafff9" />
          <rect width="20" height="60" fill="#eafff9" />
          <rect x="36" y="76" width="60" height="20" fill="#eafff9" />
          <rect x="76" y="36" width="20" height="60" fill="#eafff9" />
          <rect x="38" y="38" width="20" height="20" fill="#1ff0c8" />
        </svg>
        <div style={{ marginTop: 28, fontSize: 40, fontWeight: 700, letterSpacing: -1.5 }}>Edge Swiss</div>
        <div style={{ marginTop: 12, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: "#a3a29d" }}>
          Spot the ball
        </div>
      </div>
    ),
    { width: 1170, height: 2532 }
  );
}

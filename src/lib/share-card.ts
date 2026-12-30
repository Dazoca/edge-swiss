export type ShareResult = { distance: number; title: string; free?: boolean };

const W = 1080, H = 1350, SCORE = '"Edge Score", Archivo, Arial, sans-serif', TEXT = "Archivo, Arial, sans-serif";

/** The words that go with the picture. Plain facts only: how far the pick was, never a win or a chance of one. */
export const shareText = (r: ShareResult) => `My pick was ${r.distance.toFixed(1)} px from the ball on Edge Swiss${r.free ? ", on a free go" : ""}.`;

/** Draws the result as a picture for WhatsApp or Instagram. It shows the distance, never the match photo or where the ball was. */
export async function drawCard(r: ShareResult): Promise<Blob | null> {
  await Promise.all([document.fonts.load(`200px ${SCORE}`, "0123456789."), document.fonts.load(`800 90px ${TEXT}`)]).catch(() => null);
  const c = document.createElement("canvas"), k = c.getContext("2d");
  if (!k) return null;
  c.width = W; c.height = H;
  const near = r.distance <= 10, bg = near ? "#d4ff4a" : "#1547ff", ink = near ? "#0d0d0e" : "#ffffff", soft = near ? "#e8ffa0" : "#4b71ff";
  k.fillStyle = bg; k.fillRect(0, 0, W, H);
  /* dots around the ball */
  const bx = W * 0.5, by = 760, gap = 45;
  k.fillStyle = soft; k.beginPath();
  for (let y = gap / 2, j = 0; y < H; y += gap * 0.866, j++) for (let x = j % 2 ? gap : gap / 2; x < W + gap; x += gap) { const s = Math.max(0.1, 1 - Math.hypot(x - bx, y - by) / 620), d = s * s * gap * 0.46 + 1.5; k.moveTo(x + d, y); k.arc(x, y, d, 0, 7); }
  k.fill();
  /* the pick, at a distance that suits the result, and the ball */
  const far = Math.min(330, 60 + Math.sqrt(Math.min(r.distance, 400) / 400) * 290), a = -0.62, px = bx + Math.cos(a) * far, py = by + Math.sin(a) * far;
  k.strokeStyle = ink; k.lineWidth = 11; k.lineCap = "round"; k.setLineDash([0, 27]); k.beginPath(); k.moveTo(bx, by); k.lineTo(px, py); k.stroke(); k.setLineDash([]);
  const disc = (x: number, y: number, rad: number, fill: string) => { k.fillStyle = "#0d0d0e"; k.beginPath(); k.arc(x, y, rad + 9, 0, 7); k.fill(); k.fillStyle = fill; k.beginPath(); k.arc(x, y, rad, 0, 7); k.fill(); };
  disc(bx, by, 58, near ? "#ffffff" : "#d4ff4a"); disc(px, py, 34, "#1ff0c8");
  k.fillStyle = ink; k.textBaseline = "alphabetic";
  const fit = (t: string, size: number, font: (s: number) => string, max: number) => { k.font = font(size); const w = k.measureText(t).width; k.font = font(w > max ? (size * max) / w : size); };
  const num = `${r.distance.toFixed(1)} px`;
  fit(num, 270, (s) => `${s}px ${SCORE}`, W - 140); k.fillText(num, 70, 330);
  k.font = `800 92px ${TEXT}`; k.fillText("from the ball", 74, 438);
  k.font = `700 40px ${TEXT}`; k.fillText(r.title, 76, 110);
  /* logo and small print */
  k.save(); k.translate(76, 1150); k.scale(1.05, 1.05); for (const [x, y, w, h] of [[0, 0, 60, 20], [0, 0, 20, 60], [36, 76, 60, 20], [76, 36, 20, 60]]) k.fillRect(x, y, w, h); k.beginPath(); k.arc(48, 48, 12, 0, 7); k.fillStyle = near ? "#0d0d0e" : "#d4ff4a"; k.fill(); k.restore();
  k.fillStyle = ink; k.font = `800 56px ${TEXT}`; k.fillText("Edge Swiss", 212, 1196); k.font = `600 32px ${TEXT}`; k.fillText("Where was the ball? edge-swiss.vercel.app", 214, 1246);
  k.font = `500 26px ${TEXT}`; k.fillText("18+ only. South African residents. Play responsibly.", 76, 1310);
  return new Promise((res) => c.toBlob(res, "image/png"));
}

/** Opens the phone's share sheet with the picture, or saves it on a computer. */
export async function shareResult(r: ShareResult): Promise<"shared" | "saved" | "stopped" | "failed"> {
  const blob = await drawCard(r).catch(() => null);
  if (!blob) return "failed";
  const file = new File([blob], "edge-swiss-result.png", { type: "image/png" });
  if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text: shareText(r) }); return "shared"; } catch (e) { if ((e as Error).name === "AbortError") return "stopped"; }
  }
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "saved";
}

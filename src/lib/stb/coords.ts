/**
 * Spot the Ball — one coordinate system for every surface (game mobile+desktop, basket, My entries,
 * results/winners, judges' screen).
 *
 * Picks are ALWAYS integer pixels in MASTER image space: (0,0) = top-left pixel of the stored master,
 * bounds [0, width-1] × [0, height-1], with width/height taken from the DB (game_images.width_px/height_px),
 * never from whichever variant (1280/2560/full) the browser happened to load.
 *
 * A Transform maps master pixels → CSS pixels of a viewport:  screen = image * scale + t.
 */
export type Pt = { x: number; y: number };

/** Master size used when the DB has no game image dimensions (matches seeded images). */
export const DEFAULT_MASTER = { width: 3200, height: 2133 } as const;

/** Euclidean distance in master pixels — the single definition used by judging, rewards and /account. */
export const distance = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export type Size = { width: number; height: number };
export type Transform = { scale: number; tx: number; ty: number };

/** screen (CSS px, relative to the viewport's top-left) → master image px (unrounded). */
export function toImage(p: Pt, t: Transform): Pt {
  return { x: (p.x - t.tx) / t.scale, y: (p.y - t.ty) / t.scale };
}

/** master image px → screen (CSS px, relative to the viewport's top-left). */
export function toScreen(p: Pt, t: Transform): Pt {
  return { x: p.x * t.scale + t.tx, y: p.y * t.scale + t.ty };
}

/** Round + clamp to a valid stored pick. The server applies the same clamp. */
export function clampToImage(p: Pt, m: Size): Pt {
  const r = (v: number, max: number) => Math.min(max - 1, Math.max(0, Math.round(v)));
  return { x: r(p.x, m.width), y: r(p.y, m.height) };
}

/** The pick under a screen point (e.g. the fixed crosshair). */
export function pickAt(screen: Pt, t: Transform, m: Size): Pt {
  return clampToImage(toImage(screen, t), m);
}

export const fitScale = (view: Size, m: Size) => Math.min(view.width / m.width, view.height / m.height);
export const coverScale = (view: Size, m: Size) => Math.max(view.width / m.width, view.height / m.height);

/** Transform that puts master point `center` at the viewport centre at the given scale. */
export function centredOn(center: Pt, scale: number, view: Size): Transform {
  return { scale, tx: view.width / 2 - center.x * scale, ty: view.height / 2 - center.y * scale };
}

/** The master point currently under the viewport centre. */
export function centreOf(t: Transform, view: Size): Pt {
  return toImage({ x: view.width / 2, y: view.height / 2 }, t);
}

/** Zoom by `factor` keeping the master point under screen point `anchor` fixed. */
export function zoomAround(t: Transform, anchor: Pt, newScale: number): Transform {
  const ip = toImage(anchor, t);
  return { scale: newScale, tx: anchor.x - ip.x * newScale, ty: anchor.y - ip.y * newScale };
}

/** Keep the image point under the crosshair (viewport centre) inside the master. */
export function clampCentre(t: Transform, view: Size, m: Size): Transform {
  const c = centreOf(t, view);
  const cx = Math.min(m.width - 0.5, Math.max(0, c.x));
  const cy = Math.min(m.height - 0.5, Math.max(0, c.y));
  return cx === c.x && cy === c.y ? t : centredOn({ x: cx, y: cy }, t.scale, view);
}

/**
 * Mobile opening view: a portrait 4:5 window of the master centred on the admin focus point
 * (falls back to the image centre), scaled to cover the viewport.
 */
export function portraitWindow(m: Size, focus?: Pt | null): { center: Pt; window: Size } {
  const ratio = 4 / 5;
  let w = Math.min(m.width, m.height * ratio);
  let h = w / ratio;
  if (h > m.height) { h = m.height; w = h * ratio; }
  const f = focus ?? { x: m.width / 2, y: m.height / 2 };
  const cx = Math.min(m.width - w / 2, Math.max(w / 2, f.x));
  const cy = Math.min(m.height - h / 2, Math.max(h / 2, f.y));
  return { center: { x: cx, y: cy }, window: { width: w, height: h } };
}

export function initialMobileTransform(view: Size, m: Size, focus?: Pt | null): Transform {
  const { center, window } = portraitWindow(m, focus);
  return centredOn(center, coverScale(view, window), view);
}

/**
 * Desktop/legacy "cover" board: image covers the box at `zoom`, panned by `pan` (CSS px).
 * Same maths SpotTheBall/JudgeCanvas used inline before.
 */
export function coverTransform(view: Size, m: Size, zoom = 1, pan: Pt = { x: 0, y: 0 }): Transform {
  const s = coverScale(view, m) * zoom;
  return { scale: s, tx: (view.width - m.width * s) / 2 + pan.x, ty: (view.height - m.height * s) / 2 + pan.y };
}

/** Percent position of a master point inside an element that shows the whole master (no crop). */
export function toPercent(p: Pt, m: Size) {
  return { left: `${(p.x / m.width) * 100}%`, top: `${(p.y / m.height) * 100}%` };
}

/** Max zoom: 3 CSS px per master px, i.e. 3× master native resolution. */
export const MAX_SCALE = 3;

/** Which variant to load for a given on-screen scale (CSS px per master px). */
export function variantWidth(scale: number, fit: number, m: Size, dpr = 1): 1280 | 2560 | "full" {
  const needed = m.width * scale * dpr;
  if (scale / fit > 2 || needed > 2560) return "full";
  return needed > 1280 ? 2560 : 1280;
}

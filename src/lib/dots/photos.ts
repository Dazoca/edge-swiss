import comp from "./comp-photo.json";
import prac from "./practice-photo.json";

/**
 * The two photos, as luminance grids — the prototype's data.
 * The practice photo and the competition photo are never the same picture (R2).
 */

export type Lum = (u: number, v: number) => number;

export function makeLum(raw: string, w: number, h: number): Lum {
  const bytes = atob(raw);
  const LUM = new Float32Array(bytes.length * 2);
  for (let i = 0; i < bytes.length; i++) {
    const c = bytes.charCodeAt(i);
    LUM[i * 2] = (c >> 4) / 15;
    LUM[i * 2 + 1] = (c & 15) / 15;
  }
  return (u: number, v: number) => {
    u = Math.max(0, Math.min(0.9999, u)) * (w - 1);
    v = Math.max(0, Math.min(0.9999, v)) * (h - 1);
    const x = u | 0;
    const y = v | 0;
    const f = u - x;
    const g = v - y;
    const a = LUM[y * w + x]!;
    const b = LUM[y * w + x + 1]!;
    const y2 = Math.min(h - 1, y + 1);
    const c = LUM[y2 * w + x]!;
    const d = LUM[y2 * w + x + 1]!;
    return (a * (1 - f) + b * f) * (1 - g) + (c * (1 - f) + d * f) * g;
  };
}

export const compLum = makeLum(comp.raw, comp.w, comp.h);
export const practiceLum = makeLum(prac.raw, prac.w, prac.h);

/** The ball, as a fraction of the practice photo — the prototype's BALL. */
export const BALL: [number, number, number] = [0.4388, 0.1817, 0.021];

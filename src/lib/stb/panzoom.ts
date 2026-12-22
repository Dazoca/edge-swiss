import { MAX_SCALE, centreOf, centredOn, clampCentre, clampToImage, fitScale, type Pt, type Size, type Transform, zoomAround } from "./coords";

/**
 * DOM-free pan/pinch state for the fixed-crosshair game. The crosshair is always the viewport centre,
 * so the pick is simply the master pixel under the centre. Taps never place picks — only lock() does.
 */
export class PanZoom {
  t: Transform;
  private pts = new Map<number, Pt>();
  private moved = 0;
  private lastTapAt = -1e9;
  private pinch: { d: number; mid: Pt } | null = null;

  constructor(public m: Size, public view: Size, t: Transform) { this.t = clampCentre(t, view, m); }

  get minScale() { return fitScale(this.view, this.m); }
  get maxScale() { return Math.max(MAX_SCALE, this.minScale); }

  setView(view: Size) {
    const c = centreOf(this.t, this.view);
    this.view = view;
    this.t = centredOn(c, Math.min(this.maxScale, Math.max(this.minScale, this.t.scale)), view);
  }
  set(t: Transform) { this.t = clampCentre(t, this.view, this.m); }

  crosshair(): Pt { return clampToImage(centreOf(this.t, this.view), this.m); }

  centreOn(p: Pt, scale = this.t.scale) { this.set(centredOn(p, Math.min(this.maxScale, Math.max(this.minScale, scale)), this.view)); }

  zoomTo(scale: number, anchor: Pt = { x: this.view.width / 2, y: this.view.height / 2 }) {
    const s = Math.min(this.maxScale, Math.max(this.minScale, scale));
    this.set(zoomAround(this.t, anchor, s));
  }

  /** Move the crosshair by whole master pixels. */
  nudge(dx: number, dy: number) {
    const c = this.crosshair();
    this.set(centredOn({ x: c.x + dx, y: c.y + dy }, this.t.scale, this.view));
  }

  down(id: number, p: Pt) {
    this.pts.set(id, p);
    if (this.pts.size === 1) this.moved = 0;
    if (this.pts.size === 2) this.pinch = this.pinchState();
  }

  move(id: number, p: Pt) {
    const prev = this.pts.get(id);
    if (!prev) return;
    this.pts.set(id, p);
    if (this.pts.size >= 2 && this.pinch) {
      const now = this.pinchState()!;
      const s = Math.min(this.maxScale, Math.max(this.minScale, this.t.scale * (now.d / this.pinch.d)));
      let t = zoomAround(this.t, this.pinch.mid, s);
      t = { ...t, tx: t.tx + now.mid.x - this.pinch.mid.x, ty: t.ty + now.mid.y - this.pinch.mid.y };
      this.moved += 99;
      this.pinch = now;
      this.set(t);
    } else if (this.pts.size === 1) {
      const dx = p.x - prev.x, dy = p.y - prev.y;
      this.moved += Math.abs(dx) + Math.abs(dy);
      this.set({ ...this.t, tx: this.t.tx + dx, ty: this.t.ty + dy });
    }
  }

  /** Returns whether this was a (double) tap. Taps never create picks. */
  up(id: number, now = 0): { tap: boolean; doubleTap: boolean } {
    if (!this.pts.delete(id)) return { tap: false, doubleTap: false };
    this.pinch = this.pts.size >= 2 ? this.pinchState() : null;
    if (this.pts.size > 0) return { tap: false, doubleTap: false };
    const tap = this.moved < 8;
    const doubleTap = tap && now - this.lastTapAt < 300;
    this.lastTapAt = tap && !doubleTap ? now : -1e9;
    if (doubleTap) {
      // double-tap zooms around the crosshair (viewport centre), cycling back to fit at max
      const next = this.t.scale * 2 > this.maxScale * 0.99 && this.t.scale >= this.maxScale * 0.99 ? this.minScale : this.t.scale * 2;
      this.zoomTo(next);
    }
    return { tap, doubleTap };
  }

  cancel() { this.pts.clear(); this.pinch = null; }

  private pinchState() {
    const [a, b] = [...this.pts.values()];
    if (!a || !b) return null;
    return { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  }
}

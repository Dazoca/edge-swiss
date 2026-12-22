import { describe, expect, it } from "vitest";
import { centredOn, clampCentre, clampToImage, coverTransform, initialMobileTransform, pickAt, portraitWindow, toImage, toScreen, zoomAround, fitScale } from "./coords";
import { PanZoom } from "./panzoom";

const M = { width: 3200, height: 2133 };

describe("coords", () => {
  it("pick at a known master coordinate is identical at 375 / 768 / 1440 widths", () => {
    const target = { x: 2296, y: 1063 };
    const out = [375, 768, 1440].map((w) => {
      const view = { width: w, height: Math.round(w * 1.25) };
      // whatever zoom the player uses, crosshair lines up with the same master pixel
      for (const zoom of [1, 2.37, 5]) {
        const t = centredOn(target, fitScale(view, M) * zoom, view);
        const p = pickAt({ x: view.width / 2, y: view.height / 2 }, t, M);
        expect(p).toEqual(target);
      }
      // desktop cover board with arbitrary pan
      const t2 = coverTransform(view, M, 1.7, { x: 13, y: -40 });
      const s = toScreen(target, t2);
      return pickAt(s, t2, M);
    });
    expect(out).toEqual([target, target, target]);
  });

  it("toImage/toScreen round-trip (save → reload redraws at the same image point)", () => {
    const saved = clampToImage({ x: 1561.4, y: 933.2 }, M);
    const json = JSON.parse(JSON.stringify(saved));
    for (const view of [{ width: 390, height: 600 }, { width: 1440, height: 900 }]) {
      const t = coverTransform(view, M, 1.3, { x: 5, y: 9 });
      const back = toImage(toScreen(json, t), t);
      expect(back.x).toBeCloseTo(1561, 9);
      expect(back.y).toBeCloseTo(933, 9);
    }
  });

  it("uses stored master width, not the loaded variant width", () => {
    const view = { width: 390, height: 600 };
    const t = centredOn({ x: 100, y: 100 }, fitScale(view, M), view);
    // a 1280 variant is drawn at master scale: same transform → same pick
    expect(pickAt({ x: 195, y: 300 }, t, M)).toEqual({ x: 100, y: 100 });
  });

  it("clamps to image bounds", () => {
    expect(clampToImage({ x: -4, y: 99999 }, M)).toEqual({ x: 0, y: 2132 });
    const view = { width: 390, height: 600 };
    const t = clampCentre(centredOn({ x: -500, y: 5000 }, 1, view), view, M);
    const c = toImage({ x: 195, y: 300 }, t);
    expect(c.x).toBeGreaterThanOrEqual(0); expect(c.y).toBeLessThan(2133);
  });

  it("zoomAround keeps the anchor fixed", () => {
    const view = { width: 390, height: 600 };
    const t = centredOn({ x: 800, y: 700 }, 0.2, view);
    const z = zoomAround(t, { x: 195, y: 300 }, 1.4);
    expect(toImage({ x: 195, y: 300 }, z).x).toBeCloseTo(800, 9);
  });

  it("mobile opening window is portrait 4:5 around the focus point", () => {
    const w = portraitWindow(M, { x: 3100, y: 100 });
    expect(w.window.width / w.window.height).toBeCloseTo(0.8, 6);
    expect(w.center.x + w.window.width / 2).toBeLessThanOrEqual(3200);
    const t = initialMobileTransform({ width: 390, height: 600 }, M, null);
    expect(toImage({ x: 195, y: 300 }, t).x).toBeCloseTo(1600, 6);
  });
});

describe("PanZoom gestures", () => {
  const view = { width: 390, height: 600 };
  const mk = () => new PanZoom(M, view, centredOn({ x: 1600, y: 1066 }, 0.5, view));

  it("a tap without moving never changes the transform and never creates a pick", () => {
    const pz = mk(); const before = { ...pz.t };
    pz.down(1, { x: 100, y: 100 }); const r = pz.up(1, 1050);
    expect(pz.t).toEqual(before);
    expect(r).not.toHaveProperty("pick");
  });

  it("drag pans the photo under the fixed crosshair", () => {
    const pz = mk();
    pz.down(1, { x: 100, y: 100 }); pz.move(1, { x: 150, y: 100 }); pz.up(1, 400);
    expect(pz.crosshair().x).toBe(1500); // moved photo right by 50px at 0.5 scale → 100 master px left
  });

  it("pinch zooms around the pinch centre", () => {
    const pz = mk();
    pz.down(1, { x: 145, y: 300 }); pz.down(2, { x: 245, y: 300 });
    pz.move(2, { x: 345, y: 300 });
    expect(pz.t.scale).toBeCloseTo(1, 6);
  });

  it("nudge moves exactly 1 master pixel", () => {
    const pz = mk(); const a = pz.crosshair();
    pz.nudge(1, 0); pz.nudge(1, 0); pz.nudge(0, -1);
    expect(pz.crosshair()).toEqual({ x: a.x + 2, y: a.y - 1 });
  });
});

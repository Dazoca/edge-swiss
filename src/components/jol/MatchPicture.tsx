"use client";

import { useEffect, useRef } from "react";
import { CENTRE, DEPTH, PHOTO, PLAYERS, STADIUM } from "@/lib/hero/match-picture";

const VERTEX = `
  attribute vec3 dot; attribute float z;
  uniform vec2 size, turn, centre; uniform vec4 view; uniform vec3 mouse; uniform float ratio, backing;
  varying float black;
  void main(){
    float s = view.w * .5 * 4.568, far = abs(z);
    vec2 mid = view.xy + view.zw * .5;
    /* turn everything around one point */
    vec3 w = vec3((dot.xy - centre) / s * far + (centre - mid) / s * (far - 7.35), far - 7.35);
    float cx = cos(turn.x), sx = sin(turn.x), cy = cos(turn.y), sy = sin(turn.y);
    w = vec3(w.x * cx + w.z * sx, w.y, w.z * cx - w.x * sx);
    w = vec3(w.x, w.y * cy - w.z * sy, w.z * cy + w.y * sy);
    float near = max(2.5, w.z + 7.35);
    vec2 p = mid + ((centre - mid) / s * 7.35 + w.xy) / near * s;
    float r = dot.z * far / near * (view.y > 0. ? smoothstep(view.y - 10., view.y + 10., p.y) : 1.);
    /* a soft lens under the mouse */
    vec2 m = p - mouse.xy; float e = smoothstep(mouse.z, 0., length(m)); p += m * e * .42; r *= 1. + e * .6;
    /* players get a black disc behind them, so the stadium does not show through */
    black = backing; if (backing > .5) r = view.z / 170.;
    gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.);
    gl_PointSize = r < .45 ? 0. : r * 2. * ratio + 1.;
  }`;

const FRAGMENT = `
  precision mediump float; varying float black;
  void main(){
    float d = length(gl_PointCoord - .5), a = 1. - smoothstep(black > .5 ? .4 : .34, .5, d);
    gl_FragColor = vec4(mix(vec3(1.), vec3(.027, .024, .039), black) * a, a);
  }`;

const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const halves = (s: string) => {
  const b = bytes(s), a = new Float32Array(b.length * 2);
  b.forEach((v, i) => { a[i * 2] = (v >> 4) / 15; a[i * 2 + 1] = (v & 15) / 15; });
  return a;
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const sample = (a: Float32Array, w: number, h: number, u: number, v: number) => {
  u = clamp(u) * (w - 1.01); v = clamp(v) * (h - 1.01);
  const x = u | 0, y = v | 0, f = u - x, g = v - y, i = y * w + x;
  return (a[i] * (1 - f) + a[i + 1] * f) * (1 - g) + (a[i + w] * (1 - f) + a[i + w + 1] * f) * g;
};

/**
 * The match, picture only: a dot-matrix stadium that follows the pointer.
 * No words, logo or buttons — the hero of the 27edgı home page.
 */
export function MatchPicture() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const match = hostRef.current;
    if (!match) return;
    let canvas = match.querySelector("canvas") as HTMLCanvasElement;
    if (!canvas) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const players = halves(PLAYERS), stadium = halves(STADIUM), depth = bytes(DEPTH);
    const depthAt = (u: number, v: number) => depth[Math.min(149, (v * 150) | 0) * 240 + Math.min(239, (u * 240) | 0)];

    let gl: WebGLRenderingContext | null = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    let flat: CanvasRenderingContext2D | null = null;
    const U: Record<string, WebGLUniformLocation | null> = {};
    let buffer: WebGLBuffer | null = null;
    let program: WebGLProgram | null = null;

    function setup(): boolean {
      if (!gl) return false;
      const g = gl;
      const make = (type: number, src: string) => {
        const s = g.createShader(type)!;
        g.shaderSource(s, src); g.compileShader(s);
        return s;
      };
      program = g.createProgram();
      g.attachShader(program, make(g.VERTEX_SHADER, VERTEX));
      g.attachShader(program, make(g.FRAGMENT_SHADER, FRAGMENT));
      g.linkProgram(program);
      if (!g.getProgramParameter(program, g.LINK_STATUS)) return false;
      g.useProgram(program);
      for (const n of ["size", "turn", "centre", "view", "mouse", "ratio", "backing"]) U[n] = g.getUniformLocation(program, n);
      buffer = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buffer);
      const dot = g.getAttribLocation(program, "dot"), z = g.getAttribLocation(program, "z");
      g.enableVertexAttribArray(dot); g.enableVertexAttribArray(z);
      g.vertexAttribPointer(dot, 3, g.FLOAT, false, 16, 0);
      g.vertexAttribPointer(z, 1, g.FLOAT, false, 16, 12);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      return true;
    }
    if (gl && !setup()) gl = null;
    /* On a phone the perspective shader's zoom keys off the fitted picture width,
       which the height fit pushes to ~3.5 screens — only a sliver of the stadium
       reaches the glass. The flat dot render fills the screen properly and reads
       well at that size, so narrow screens take that path (with a touch lens). */
    const narrow = match.clientWidth < 760;
    if (gl && narrow) gl = null;
    if (!gl) {
      // older devices and phones get a flat picture
      const c = canvas.cloneNode(true) as HTMLCanvasElement;
      canvas.replaceWith(c); canvas = c;
      flat = c.getContext("2d");
    }

    /* ---------- place the dots ---------- */
    let W = 0, H = 0, D = 1, total = 0, behind = 0;
    let view = { x: 0, y: 0, w: 0, h: 0 }, centre: [number, number] = [0, 0];

    function build() {
      W = match!.clientWidth; H = match!.clientHeight; if (!W || !H) return;
      D = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * D; canvas.height = H * D;
      const full = true, wide = W >= 760, top = full ? 0 : wide ? 64 : 52, fadeFrom = wide ? .56 : .5;
      let w = W, h = W / PHOTO;
      // the perspective path fits by height (the desktop composition). The flat path
      // runs a little wider than the screen and repeats down the hero, so the stadium
      // stays whole without the dots reading as a blown-up crop.
      if (!flat && h < H) { h = H; w = H * PHOTO; }
      if (flat) { w = W * 1.35; h = w / PHOTO; }
      view = { x: Math.min(0, Math.max(W - w, W / 2 - w / 2)), y: top, w, h };
      centre = [view.x + CENTRE[0] * w, view.y + CENTRE[1] * h];

      // the flat picture tiles down the hero, so it wants a finer grid than the old
      // 6000 — otherwise the dots read as a blown-up crop instead of the stadium
      const count = gl ? (wide ? 44000 : 25000) : (wide ? 26000 : 38000);
      const side = gl ? Math.max(W * .22, w * .13) : 0; // the stadium is wider than the screen, so there is no gap when it turns
      const over = gl && full ? H * .16 : 0;
      const area = gl ? ((W + 2 * side) * (H + 2 * over) + W * H * .2) * (full ? 1 : .8) : W * H;
      const gap = Math.sqrt(area / (count * .866)) * 1.012;
      const fade = (y: number) => full ? 1 : y < top * .9 ? 0 : (1 - smooth((y / H - fadeFrom) / .24)) * clamp((y - top * .9) / (top * .55));
      const mirror = (u: number) => u < 0 ? -u : u > 1 ? 2 - u : u;
      const list: number[] = [], front: number[] = [];
      /* the flat picture repeats down the hero (mirrored, so the seam does not show);
         the perspective path uses one continuous field instead */
      const wrapV = (v: number) => {
        const t = ((v % 2) + 2) % 2;
        return t > 1 ? 2 - t : t;
      };
      const grid = (x0: number, x1: number, each: (x: number, y: number, u: number, v: number) => void) => {
        let row = 0;
        for (let y = -over; y <= H + over; y += gap * .866, row++)
          for (let x = x0 + (row % 2 ? gap / 2 : 0); x <= x1; x += gap) {
            const rawV = (y - view.y) / h;
            each(x, y, (x - view.x) / w, flat ? wrapV(rawV) : rawV);
          }
      };
      const radius = (light: number) => gap * .62 * Math.sqrt(light);

      grid(-side, W + side, (x, y, u, v) => {
        if (flat && v >= 0 && v <= 1 && depthAt(u, v)) return;
        const light = sample(stadium, 240, 150, mirror(u), mirror(v)) * fade(y);
        if (light > .004) list.push(x, y, radius(light), mix(9.7, 8.5, smooth((u - .84) / .1)));
      });
      grid(0, W, (x, y, u, v) => {
        if (v < 0 || v > 1 || fade(y) < .02) return;
        const d = depthAt(u, v); if (!d) return;
        front.push(x, y, radius(sample(players, 480, 300, u, v) * fade(y)), 5.8 + (d - 1) / 254 * 3.2);
      });
      behind = list.length / 4;
      const all = new Float32Array(list.length + front.length);
      all.set(list); all.set(front, list.length); total = all.length / 4;

      if (gl) {
        const g = gl;
        g.viewport(0, 0, canvas.width, canvas.height);
        g.bufferData(g.ARRAY_BUFFER, all, g.STATIC_DRAW);
      } else if (flat) {
        flatDots = all;
        drawFlat();
      }
      draw();
    }

    /* ---------- movement ---------- */
    let mouse: [number, number, number] = [-999, -999, 0];
    let aim: [number, number] = [0, 0];
    let turn: [number, number] = [0, 0];
    let time = 0, last = 0, frame = 0, seen = true;
    let flatDots: Float32Array | null = null;

    /* the flat render with the same lens the shader uses: a soft magnification
       under the finger (or pointer), so the picture answers the touch */
    function drawFlat() {
      if (!flat || !flatDots) return;
      flat.setTransform(D, 0, 0, D, 0, 0);
      flat.clearRect(0, 0, W, H);
      flat.fillStyle = "#fff";
      flat.beginPath();
      const mx = mouse[0], my = mouse[1], mr = mouse[2];
      const touch = mr > 0;
      for (let i = 0; i < flatDots.length; i += 4) {
        const x = flatDots[i], y = flatDots[i + 1], r0 = flatDots[i + 2];
        if (r0 <= .3) continue;
        let px = x, py = y, r = r0;
        if (touch) {
          const dx = x - mx, dy = y - my;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < mr) {
            const e = 1 - d / mr;
            const k = e * e * (3 - 2 * e);
            px += dx * k * .42;
            py += dy * k * .42;
            r *= 1 + k * .6;
          }
        }
        flat.moveTo(px + r, py);
        flat.arc(px, py, r, 0, 6.2832);
      }
      flat.fill();
    }

    function draw() {
      if (!gl || !W || gl.isContextLost()) return;
      const g = gl;
      const arrive = still.matches ? 0 : Math.pow(1 - clamp(time / 2.6), 3);
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.uniform2f(U.size as WebGLUniformLocation, W, H);
      g.uniform2f(U.centre as WebGLUniformLocation, centre[0], centre[1]);
      g.uniform4f(U.view as WebGLUniformLocation, view.x, view.y, view.w, view.h);
      g.uniform2f(U.turn as WebGLUniformLocation, turn[0] + .44 * arrive, turn[1] + .1 * arrive);
      g.uniform3f(U.mouse as WebGLUniformLocation, mouse[0], mouse[1], mouse[2]);
      g.uniform1f(U.ratio as WebGLUniformLocation, D);
      g.uniform1f(U.backing as WebGLUniformLocation, 0); g.drawArrays(g.POINTS, 0, behind);
      g.uniform1f(U.backing as WebGLUniformLocation, 1); g.drawArrays(g.POINTS, behind, total - behind);
      g.uniform1f(U.backing as WebGLUniformLocation, 0); g.drawArrays(g.POINTS, behind, total - behind);
    }

    function loop(now: number) {
      frame = 0;
      const dt = Math.min(.05, (now - last) / 1000 || .016), ease = 1 - Math.exp(-dt * 4);
      last = now; time += dt;
      turn[0] += (aim[0] + Math.sin(time * .42) * .075 - turn[0]) * ease;
      turn[1] += (aim[1] + Math.sin(time * .31) * .018 - turn[1]) * ease;
      draw(); play();
    }
    const play = () => {
      if (gl && !frame && seen && !document.hidden && !still.matches) frame = requestAnimationFrame(loop);
    };

    /* follow the mouse — and a finger: touch gets the same lens, plus a small
       haptic tick when it lands, so the picture answers the hand */
    const onMove = (e: PointerEvent) => {
      const b = match!.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      const touch = e.pointerType === "touch";
      mouse = [x, y, touch ? 110 : (W >= 760 ? 150 : 80)];
      if (!touch) aim = [(.5 - x / W) * .5, (y / H - .5) * .08];
      if (flat) drawFlat();
    };
    const onLeave = () => { mouse = [-999, -999, 0]; aim = [0, 0]; if (flat) drawFlat(); };
    const onUp = (e: PointerEvent) => { if (e.pointerType === "touch") { mouse = [-999, -999, 0]; if (flat) drawFlat(); } };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      const b = match!.getBoundingClientRect();
      mouse = [e.clientX - b.left, e.clientY - b.top, 110];
      if (navigator.vibrate) navigator.vibrate(8);
      else (navigator as { hapticFeedback?: () => void }).hapticFeedback?.();
      if (flat) drawFlat();
    };
    match.addEventListener("pointermove", onMove);
    match.addEventListener("pointerleave", onLeave);
    match.addEventListener("pointerdown", onDown);
    match.addEventListener("pointerup", onUp);
    match.addEventListener("pointercancel", onUp);

    /* ---------- start, and rest when nobody is looking ---------- */
    const ro = new ResizeObserver(() => { if (match.clientWidth !== W || match.clientHeight !== H) build(); });
    ro.observe(match);
    const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; play(); });
    io.observe(match);
    const onVis = () => play();
    document.addEventListener("visibilitychange", onVis);
    const onStill = () => { draw(); play(); };
    still.addEventListener("change", onStill);
    const onLost = (e: Event) => e.preventDefault();
    const onRestored = () => { if (setup()) { build(); play(); } };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    build(); play();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      match.removeEventListener("pointerdown", onDown);
      match.removeEventListener("pointerup", onUp);
      match.removeEventListener("pointercancel", onUp);
      still.removeEventListener("change", onStill);
      match.removeEventListener("pointermove", onMove);
      match.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, []);

  return (
    <div ref={hostRef} className="jol-match" data-fade="none">
      <canvas aria-hidden="true" />
    </div>
  );
}

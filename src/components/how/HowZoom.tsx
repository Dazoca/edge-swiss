"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Step = { n: string; title: string; body: string; tag: string };
type Rule = { label: string; value: string };

/** Colour of the ink on each scene, and of the scene itself, in order. */
const BONE = "#f2f1ed";
const NIGHT = "#0d0d0e";
const COBALT = "#2f4bff";
const INK = [BONE, BONE, NIGHT, BONE, BONE, BONE, NIGHT, BONE];
const GROUND = [NIGHT, COBALT, BONE, NIGHT, COBALT, NIGHT, BONE, NIGHT];
const TONE = ["hz-cobalt", "hz-paper", "hz-night", "hz-cobalt", "hz-night", "hz-paper"];

const cross = (x: number, y: number, r: number) => `M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`;

/** One drawing per step. The circle marked data-open is the way into the next step. */
const ART: ReactNode[] = [
  <svg key="1" className="hz-art" viewBox="0 0 480 400" aria-hidden="true">
    {[0, 1, 2].flatMap((j) => [0, 1, 2].map((i) => (i === 1 && j === 0 ? null : <rect key={`${i}${j}`} className="l" x={20 + i * 152} y={40 + j * 112} width="136" height="96" />)))}
    <rect x="164" y="32" width="152" height="112" fill={NIGHT} stroke={BONE} strokeWidth="6" />
    <circle data-open cx="240" cy="78" r="21" fill={BONE} />
    <path className="l" d="M206 122h68" />
  </svg>,
  <svg key="2" className="hz-art" viewBox="0 0 480 400" aria-hidden="true">
    <g transform="rotate(-7 240 200)">
      <path className="l" d="M10 100h460v72a28 28 0 0 0 0 56v72H10v-72a28 28 0 0 0 0-56z" />
      <path className="l" strokeDasharray="9 9" d="M330 100v200" />
      <path className="l" d="M50 146h190M50 184h130" />
      <rect className="l" x="50" y="222" width="118" height="40" />
      <circle className="l" cx="399" cy="200" r="46" />
      <circle data-open cx="399" cy="200" r="27" fill={NIGHT} />
    </g>
  </svg>,
  <div key="3" className="hz-photo">
    <canvas aria-hidden="true" />
    <svg viewBox="0 0 480 338" aria-hidden="true" style={{ ["--ln" as string]: "var(--hz-soft)" }}>
      <path className="l" d="M214 0v48M214 132v206M0 90h172M256 90h224" />
      <circle className="l" cx="214" cy="90" r="42" style={{ strokeWidth: 4 }} />
      <circle data-open cx="214" cy="90" r="17" fill={COBALT} />
    </svg>
  </div>,
  <svg key="4" className="hz-art" viewBox="0 0 480 400" aria-hidden="true">
    <path className="l" style={{ strokeWidth: 5 }} d="M156 172v-52a84 84 0 0 1 168 0v52" />
    <rect className="l" style={{ strokeWidth: 5 }} x="98" y="172" width="284" height="206" />
    <path className="l" d="M42 206h112M326 206h112M42 344h112M326 344h112" />
    <path d="M229 262h22l9 74h-40z" fill={NIGHT} />
    <circle data-open cx="240" cy="250" r="29" fill={NIGHT} />
  </svg>,
  <svg key="5" className="hz-art" viewBox="0 0 480 400" aria-hidden="true" style={{ ["--ln" as string]: "var(--hz-soft)" }}>
    <circle className="l" cx="240" cy="200" r="142" />
    <path className="l" strokeDasharray="7 8" d="M240 200L112 70M240 200L368 70M240 200L62 250M240 200L418 250M240 200V320" />
    <path className="l" d={[[112, 70], [368, 70], [62, 250], [418, 250], [240, 320]].map(([x, y]) => cross(x, y, 20)).join("")} />
    <circle className="l" cx="240" cy="200" r="36" />
    <circle data-open cx="240" cy="200" r="23" fill={BONE} />
  </svg>,
  <svg key="6" className="hz-art" viewBox="0 0 480 400" aria-hidden="true">
    <path className="l" d="M14 350h452" />
    <path className="l" style={{ stroke: COBALT, strokeWidth: 4 }} strokeDasharray="11 10" d="M130 160L368 256" />
    <path className="l" d="M168 98v-16h206v16" />
    <text className="t" x="271" y="66" textAnchor="middle">3.2 px</text>
    <circle cx="368" cy="256" r="19" fill={COBALT} />
    <path d={cross(368, 256, 12)} stroke={BONE} strokeWidth="2.6" />
    <circle className="l" cx="130" cy="160" r="62" />
    <circle data-open cx="130" cy="160" r="44" fill={NIGHT} />
  </svg>,
];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => t * t * (3 - 2 * t);

/** The match, drawn once as dots for step 03. */
async function drawPhoto(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth, h = canvas.clientHeight, g = canvas.getContext("2d");
  if (!w || !h || !g) return;
  const { PLAYERS, STADIUM, DEPTH } = await import("@/lib/hero/match-picture");
  const bytes = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const halves = (s: string) => { const b = bytes(s), a = new Float32Array(b.length * 2); b.forEach((v, i) => { a[i * 2] = (v >> 4) / 15; a[i * 2 + 1] = (v & 15) / 15; }); return a; };
  const players = halves(PLAYERS), stadium = halves(STADIUM), depth = bytes(DEPTH);
  const scale = 3, gap = Math.max(4.4, w / 125), ratio = w / h, cw = Math.min(1, ratio / 1.6), ch = Math.min(1, 1.6 / ratio);
  canvas.width = w * scale; canvas.height = h * scale;
  g.scale(scale, scale); g.fillStyle = BONE; g.beginPath();
  let row = 0;
  for (let y = gap / 2; y < h; y += gap * 0.866, row++) {
    for (let x = row % 2 ? gap : gap / 2; x < w; x += gap) {
      const u = (1 - cw) / 2 + (x / w) * cw, v = (1 - ch) * 0.2 + (y / h) * ch;
      const at = Math.min(149, (v * 150) | 0) * 240 + Math.min(239, (u * 240) | 0);
      const light = depth[at] ? players[Math.min(299, (v * 300) | 0) * 480 + Math.min(479, (u * 480) | 0)] : stadium[at] * 0.55;
      const r = gap * 0.6 * Math.sqrt(light);
      if (r < 0.3) continue;
      g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832);
    }
  }
  g.fill();
}

/**
 * How it works as one long zoom. It starts in the dot of the i in "Skill"; each step's
 * drawing then hides the way into the next, and the ball itself opens on the rules.
 * The markup is a plain list of sections, so it reads and prints without JavaScript.
 */
export function HowZoom({ lead, steps, rules, children }: { lead: string; steps: Step[]; rules: Rule[]; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current, header = document.querySelector<HTMLElement>("header[data-masthead]");
    if (!root) return;
    const stage = root.querySelector<HTMLElement>(".hz-stage")!, nav = root.querySelector<HTMLElement>(".hz-steps")!, canvas = root.querySelector<HTMLCanvasElement>(".hz-photo canvas")!;
    const scenes = Array.from(root.querySelectorAll<HTMLElement>(".hz-sc")), buttons = Array.from(nav.querySelectorAll<HTMLElement>("button")), LAST = scenes.length - 1;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint = (i: number) => { header?.style.setProperty("--hz-ink", INK[i]); header?.style.setProperty("--hz-bg", GROUND[i]); };
    const past = (on: boolean) => { if (on) header?.setAttribute("data-hz-past", ""); else header?.removeAttribute("data-hz-past"); };

    type Open = { x: number; y: number; r: number; k: number; fx: number; fy: number };
    type Leg = { start: number; hold: number; go: number };
    let W = 0, H = 0, R = 0, opens: Open[] = [], legs: Leg[] = [], length = 0, target = 0, p = 0, raf = 0, last = 0, alive = true;

    /** Measure where each opening is, and how far to zoom so it covers the screen. */
    const build = () => {
      const zoom = !still.matches;
      root.classList.toggle("is-zoom", zoom);
      scenes.forEach((s) => { s.style.transform = s.style.clipPath = s.style.visibility = ""; });
      W = stage.clientWidth; H = stage.clientHeight; R = Math.hypot(W, H) / 2 + 3;
      if (!zoom) { root.querySelector<HTMLElement>(".hz-long")!.style.height = ""; void drawPhoto(canvas); return; }
      stage.style.setProperty("--R", `${R}px`);
      const o = stage.getBoundingClientRect();
      opens = scenes.slice(0, LAST).map((s) => {
        const el = s.querySelector<SVGCircleElement | HTMLElement>("[data-open]")!, q = el.getBoundingClientRect();
        const m = el instanceof SVGCircleElement ? el.getScreenCTM() : null;
        const r = m ? (el as SVGCircleElement).r.baseVal.value * Math.hypot(m.a, m.b) : q.width / 2;
        const x = q.left - o.left + q.width / 2, y = q.top - o.top + q.height / 2, k = R / r;
        return { x, y, r, k, fx: (k * x - W / 2) / (k - 1), fy: (k * y - H / 2) / (k - 1) };
      });
      let a = 0;
      legs = opens.map((q, i) => { const leg = { start: a, hold: i ? 0.42 : 0.12, go: 0.55 + Math.log(q.k) * 0.24 }; a += leg.hold + leg.go; return leg; });
      length = a + 0.35;
      root.querySelector<HTMLElement>(".hz-long")!.style.height = `${(length + 1) * H}px`;
      void drawPhoto(canvas);
      target = p = Math.min(length, scrolled());
      frame();
    };

    const scrolled = () => Math.max(0, -root.getBoundingClientRect().top / H);
    const where = (v: number): [number, number] => {
      let i = 0;
      while (i < LAST && v >= legs[i].start + legs[i].hold + legs[i].go) i++;
      return i === LAST ? [LAST, 0] : [i, clamp((v - legs[i].start - legs[i].hold) / legs[i].go)];
    };

    const frame = () => {
      const [i, t] = where(p), q = opens[i], k = q ? Math.pow(q.k, ease(t)) : 1;
      scenes.forEach((s, n) => { s.style.visibility = n === i || n === i + 1 ? "visible" : "hidden"; });
      const cx = q ? q.fx + (q.x - q.fx) * k : 0, cy = q ? q.fy + (q.y - q.fy) * k : 0;
      if (q) {
        const n = k / q.k;
        scenes[i].style.transform = `translate(${q.fx * (1 - k)}px,${q.fy * (1 - k)}px) scale(${k})`;
        scenes[i].style.clipPath = "none";
        scenes[i + 1].style.transform = `translate(${cx - (W / 2) * n}px,${cy - (H / 2) * n}px) scale(${n})`;
        scenes[i + 1].style.clipPath = `circle(${R}px at 50% 50%)`;
      } else { scenes[LAST].style.transform = "none"; scenes[LAST].style.clipPath = "none"; }
      /* what is behind the header, and behind the step numbers */
      const behind = (x: number, y: number) => (q && Math.hypot(cx - x, cy - y) < q.r * k ? i + 1 : i);
      paint(behind(W * 0.2, 36));
      const active = t > 0.6 ? i + 1 : i;
      nav.style.color = INK[behind(W * 0.12, H - 36)];
      nav.toggleAttribute("data-off", active < 1 || active > steps.length);
      buttons.forEach((b, n) => (n + 1 === active ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    };

    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016), gap = target - p;
      last = now;
      p = Math.abs(gap) < 0.0006 ? target : p + gap * (1 - Math.exp(-dt * 9));
      frame();
      if (header?.hasAttribute("data-hz-past")) paint(LAST);
      if (p !== target) raf = requestAnimationFrame(loop);
    };
    const onScroll = () => {
      const gone = root.querySelector<HTMLElement>(".hz-long")!.getBoundingClientRect().bottom < H - 4 && !still.matches;
      past(gone || (still.matches && root.getBoundingClientRect().bottom < 60));
      if (gone) paint(LAST);
      if (still.matches) { let n = 0; scenes.forEach((s, j) => { if (s.getBoundingClientRect().top <= 36) n = j; }); paint(n); return; }
      target = Math.min(length, scrolled());
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const jump = (v: number) => window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY + v * H });
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-step], [data-rules]");
      if (!el) return;
      e.preventDefault();
      if (el.dataset.step) { const leg = legs[Number(el.dataset.step)]; if (leg) jump(leg.start + leg.hold * 0.4); }
      else if (still.matches) scenes[LAST].scrollIntoView();
      else jump(length - 0.2);
    };

    build();
    onScroll();
    /* the page grew, so take a link such as #judging to its place again */
    const hash = window.location.hash.slice(1), aim = hash ? document.getElementById(hash) : null;
    if (aim && !root.contains(aim)) aim.scrollIntoView();
    void document.fonts.ready.then(() => { if (alive && !still.matches && Math.abs(scrolled() - p) < 0.01) build(); });
    const ro = new ResizeObserver(() => {
      if (still.matches || (stage.clientWidth === W && Math.abs(stage.clientHeight - H) < 90)) return;
      const inside = root.getBoundingClientRect().bottom > 60, v = scrolled();
      build();
      if (inside) { jump(Math.min(v, length)); target = p = Math.min(v, length); frame(); }
    });
    ro.observe(stage);
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("click", onClick);
    still.addEventListener("change", build);
    return () => {
      alive = false; ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("click", onClick);
      still.removeEventListener("change", build);
      header?.removeAttribute("data-hz-past"); header?.style.removeProperty("--hz-ink"); header?.style.removeProperty("--hz-bg");
    };
  }, [steps.length]);

  return (
    <section ref={ref} className="hz" aria-label="How it works">
      <div className="hz-long">
        <div className="hz-stage">
          <div className="hz-sc hz-night hz-hero">
            <div className="hz-pg">
              <p className="k hz-mono">How it works</p>
              <h1 aria-label="Skill, not luck. A straight line.">
                <span aria-hidden="true">Sk<b className="hz-i">ı<i data-open /></b>ll,<br /> not luck</span>
                <em aria-hidden="true">A straight<br /> line</em>
              </h1>
              <p className="hz-lead">{lead}</p>
              <p className="hz-go hz-mono"><span>Scroll into the blue dot ↓</span><a href="#rules" data-rules>Skip to the rules</a></p>
            </div>
          </div>
          {steps.map((s, i) => (
            <div key={s.n} className={`hz-sc ${TONE[i]}`}>
              <div className="hz-pg hz-st">
                <div className="hz-w">
                  <div className="hz-n" aria-hidden="true">{s.n}</div>
                  <h2>{s.title}</h2>
                  <p>{s.body}</p>
                  <span className="hz-tag hz-mono">{s.tag}</span>
                </div>
                {ART[i]}
              </div>
            </div>
          ))}
          <div className="hz-sc hz-night" id="rules">
            <div className="hz-pg hz-rules">
              <div>
                <h2 className="k hz-mono">The rules in one table</h2>
                <dl>{rules.map((r) => <div key={r.label}><dt className="hz-mono">{r.label}</dt><dd>{r.value}</dd></div>)}</dl>
              </div>
              <div className="hz-over hz-in">{children}</div>
            </div>
          </div>
          <nav className="hz-steps hz-mono" aria-label="Steps" data-off="">
            {steps.map((s, i) => <button key={s.n} type="button" data-step={i + 1} aria-label={`Step ${i + 1}: ${s.title}`}>{s.n}</button>)}
          </nav>
        </div>
      </div>
      <div className="hz-after"><div className="hz-over">{children}</div></div>
    </section>
  );
}

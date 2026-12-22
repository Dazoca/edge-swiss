import { tick } from "@/lib/sound";

/** Tears a small ticket stub off `from` and sends it to the header basket. Purely decorative. */
export function flyTicket(from: Element, qty = 1) {
  if (typeof window === "undefined") return;
  tick("add");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = Array.from(document.querySelectorAll<HTMLElement>("[data-basket-target]")).find((el) => el.offsetParent !== null);
  if (!target) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const W = 56;
  const H = 32;
  const x0 = a.left + a.width / 2 - W / 2;
  const y0 = a.top + a.height / 2 - H / 2;
  const x1 = b.left + b.width / 2 - W / 2;
  const y1 = Math.max(-H * 2, b.top + b.height / 2 - H / 2);
  const lift = Math.min(y0, y1) - 56;

  const stub = document.createElement("div");
  stub.className = "edge-fly";
  stub.setAttribute("aria-hidden", "true");
  stub.textContent = `+${qty}`;
  document.body.appendChild(stub);

  const anim = stub.animate(
    [
      { transform: `translate3d(${x0}px,${y0}px,0) rotate(0deg) scale(0.6)`, opacity: 0 },
      { transform: `translate3d(${x0}px,${y0 - 18}px,0) rotate(-7deg) scale(1)`, opacity: 1, offset: 0.18 },
      { transform: `translate3d(${(x0 + x1) / 2}px,${lift}px,0) rotate(6deg) scale(1)`, opacity: 1, offset: 0.6 },
      { transform: `translate3d(${x1}px,${y1}px,0) rotate(0deg) scale(0.45)`, opacity: 0.9 },
    ],
    { duration: 720, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "forwards" },
  );
  const done = () => {
    stub.remove();
    target.removeAttribute("data-bump");
    void target.offsetWidth;
    target.setAttribute("data-bump", "true");
    window.setTimeout(() => target.removeAttribute("data-bump"), 500);
  };
  anim.onfinish = done;
  anim.oncancel = done;
}

const CONFETTI = ["#d4f04c", "#d4f04c", "#d4f04c", "#2f4bff", "#e8442a", "#c9b8ff", "#0b0f1f"];

/** Small paper-confetti burst from a button. Lime-led; ~28 DOM squares animated with WAAPI, removed after. Skipped under reduced motion. */
export function confetti(from: Element, count = 28) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = from.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const layer = document.createElement("div");
  layer.className = "edge-confetti";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);
  let left = count;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    const w = 6 + Math.random() * 6;
    const strip = Math.random() < 0.4;
    p.style.cssText = `left:${cx}px;top:${cy}px;width:${strip ? w * 0.5 : w}px;height:${strip ? w * 1.6 : w}px;background:${CONFETTI[i % CONFETTI.length]}`;
    layer.appendChild(p);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3;
    const v = 90 + Math.random() * 130;
    const dx = Math.cos(a) * v;
    const dy = Math.sin(a) * v;
    const rot = (Math.random() - 0.5) * 720;
    const anim = p.animate(
      [
        { transform: "translate(-50%,-50%) rotate(0deg) scale(.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot / 2}deg) scale(1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(calc(-50% + ${dx * 1.25}px), calc(-50% + ${dy + 160}px)) rotate(${rot}deg) scale(.9)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" },
    );
    anim.onfinish = () => { if (--left === 0) layer.remove(); };
  }
}

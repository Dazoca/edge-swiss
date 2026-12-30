import { tick } from "@/lib/sound";

/** Throws a ball with the ticket count off `from` and sends it to the header basket. Purely decorative. */
export function flyTicket(from: Element, qty = 1) {
  if (typeof window === "undefined") return;
  tick("add");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  burst(from);
  const target = Array.from(document.querySelectorAll<HTMLElement>("[data-basket-target]")).find((el) => el.offsetParent !== null);
  if (!target) return;

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const W = 40;
  const H = 40;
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

/** A small, refined particle burst (lime and turquoise) from the centre of `from`. Decorative; skipped for reduced motion. */
export function burst(from: Element, n = 12) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const cx = a.left + a.width / 2, cy = a.top + a.height / 2;
  const colors = ["#d4ff4a", "#1ff0c8", "#d4ff4a", "#eafff9"];
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    p.className = "eg-spark";
    p.setAttribute("aria-hidden", "true");
    p.style.background = colors[i % colors.length];
    document.body.appendChild(p);
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const r = 26 + Math.random() * 22;
    const dx = Math.cos(ang) * r, dy = Math.sin(ang) * r - 6;
    const s = 0.6 + Math.random() * 0.6;
    const an = p.animate(
      [
        { transform: `translate3d(${cx}px,${cy}px,0) scale(${s})`, opacity: 0 },
        { opacity: 1, offset: 0.15 },
        { transform: `translate3d(${cx + dx}px,${cy + dy}px,0) scale(0.2)`, opacity: 0 },
      ],
      { duration: 560 + Math.random() * 160, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
    );
    an.onfinish = () => p.remove();
  }
}

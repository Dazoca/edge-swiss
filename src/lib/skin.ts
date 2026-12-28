import { headers } from "next/headers";

/**
 * Two skins, one site.
 *
 * The middleware decides the skin from the hostname and forwards it as the `x-edge-skin`
 * request header. Everything below reads that header.
 *
 *   "edge" — the Edge Swiss site (bone, Inter Tight)
 *   "jol"  — the Jol white-label shopfront (dark, Bagel Fat One)
 *
 * On the Jol host we also swap the brand name: the old Edge Swiss name and any hint of its
 * design system must not appear there.
 */
export type Skin = "edge" | "jol";

export async function getSkin(): Promise<Skin> {
  const h = await headers();
  return h.get("x-edge-skin") === "jol" ? "jol" : "edge";
}

export const BRAND = {
  edge: {
    name: "Edge Swiss",
    /** "Edge Swiss home" for aria labels */
    homeLabel: "Edge Swiss home",
    /** "· Edge Swiss" suffix, used in <title> templates */
    titleSuffix: "Edge Swiss",
  },
  jol: {
    name: "Jol",
    homeLabel: "Jol home",
    titleSuffix: "Jol",
  },
} as const;

/** The brand for the current request. Async because it reads the request headers. */
export async function getBrand() {
  const skin = await getSkin();
  return { skin, ...BRAND[skin] };
}

/** The brand synchronously, when the caller already has the skin (e.g. a server component
 *  that called getSkin() itself). */
export function brandFor(skin: Skin) {
  return { skin, ...BRAND[skin] };
}

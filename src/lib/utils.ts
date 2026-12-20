export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** R1,250.00 — comma thousands, point decimals, no space (spec money format). */
export function rand(cents: number): string {
  return `R${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** R300,000 — whole rand, comma thousands. */
export function randShort(cents: number): string {
  return `R${Math.round(cents / 100).toLocaleString("en-US")}`;
}

/** 1,284 */
export function num(n: number): string {
  return n.toLocaleString("en-US");
}

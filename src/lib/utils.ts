export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const ZAR = new Intl.NumberFormat("en-ZA", {
  style: "currency",
  currency: "ZAR",
  minimumFractionDigits: 2,
});

export function rand(cents: number): string {
  return ZAR.format(cents / 100).replace(/\s/g, "");
}

export function randShort(cents: number): string {
  return `R${Math.round(cents / 100).toLocaleString("en-ZA")}`;
}

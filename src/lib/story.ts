/** Shares the sentences of a description out between the photos, in order, so you read as you look. */
export function storyParts(text: string, photos: number): string[] {
  const s = text.replace(/\s+/g, " ").trim().split(/(?<=[.!?]) (?=[A-Z0-9"“‘'])/).filter(Boolean), n = Math.max(1, photos);
  const cut = (i: number) => (s.length >= n ? Math.floor((i * s.length) / n) : Math.min(s.length, i));
  return Array.from({ length: n }, (_, i) => s.slice(cut(i), i === n - 1 ? s.length : cut(i + 1)).join(" "));
}

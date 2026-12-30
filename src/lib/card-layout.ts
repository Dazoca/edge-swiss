/**
 * Four sizes of prize card that lock together, for any number of cards. The names are classes in
 * styles/cards.css: big is 6 columns by 2 rows, tall 3 by 2, wide 6 by 1, std 3 by 1 (of 12 columns).
 * pl and pr say which side a card takes on a phone; at1, at4 and at7 fix its first column.
 */
const START = ["big", "tall pl", "std pr", "std pr"], WIDE = ["wide", "std", "std"], END = ["std at1 pl", "std at1 pl", "tall at4 pr", "big at7"], LAST = ["std", "std", "wide"];
const TURN = [START, WIDE, END, LAST];

export function cardSizes(count: number): string[] {
  const out: string[] = [];
  for (let b = 0; out.length < count; b++) {
    const left = count - out.length;
    let block = TURN[b % TURN.length];
    if (left === 1) block = ["full"];
    else if (left === 2) block = ["half", "half"];
    else if (left === 3) block = ["big", "tall pl s1", "tall pr s1"];
    else if (left === 4) block = START;
    out.push(...block);
  }
  return out.slice(0, count);
}
/** The place of the "How it works" card: the last of the second block, when there are enough prizes. */
export const HOW_AT = 6;

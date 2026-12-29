// Welcome-back card: pure priority logic (unit tested). Data comes from /api/me/welcome.

export type WelcomeInput = {
  firstName: string | null;
  today: string; // SAST yyyy-mm-dd
  now: number;   // ms
  results: { round: string; title: string | null; slug: string; published_at: string } | null;
  dailyAvailable: boolean;
  dailyDays: string[];
  closing: { round: string; title: string | null; slug: string; closes_at: string; unplaced: number } | null;
  pointsExpiring: number;
  pointsExpireAt: string | null;
  level: string | null;
  streak: number; // round streak
};

export type WelcomeMessage = {
  kind: "results" | "daily" | "closing" | "points" | "generic";
  title: string;
  body: string;
  href: string;
  cta: string;
};

const DAY = 86_400_000;

function prevDay(d: string): string {
  return new Date(Date.parse(d + "T00:00:00Z") - DAY).toISOString().slice(0, 10);
}

/** Consecutive daily plays ending today (or yesterday, if today isn't played yet: the streak is still alive). */
export function dailyStreakFrom(days: string[], today: string): number {
  const set = new Set(days);
  let d = set.has(today) ? today : prevDay(today);
  let n = 0;
  while (set.has(d)) { n++; d = prevDay(d); }
  return n;
}

function label(r: { round: string; title: string | null }): string {
  return r.title?.trim() ? r.title.trim() : "Round " + r.round;
}

function hoursLeft(iso: string, now: number): number {
  return Math.max(1, Math.round((Date.parse(iso) - now) / 3_600_000));
}

export function pickWelcome(i: WelcomeInput): WelcomeMessage {
  const hi = i.firstName?.trim() ? "Welcome back, " + i.firstName.trim().split(/\s+/)[0] + "." : "Welcome back.";

  // 1. Results out for a round they played (within the last 7 days)
  if (i.results && i.now - Date.parse(i.results.published_at) <= 7 * DAY) {
    return { kind: "results", title: "Results are out for " + label(i.results), body: hi + " See how close your pick was.", href: "/winners/" + i.results.slug, cta: "See the reveal" };
  }
  // 2. Daily challenge not yet played today
  const playedToday = i.dailyDays.includes(i.today);
  if (i.dailyAvailable && !playedToday) {
    const s = dailyStreakFrom(i.dailyDays, i.today);
    return { kind: "daily", title: "Today's daily challenge is ready", body: s > 0 ? hi + " Keep your " + s + "-day streak going. One free pick." : hi + " One free pick. How close can you get?", href: "/free-play#daily", cta: "Play today's daily" };
  }
  // 3. A round they entered closes within 48h with picks unplaced
  if (i.closing && i.closing.unplaced > 0) {
    const ms = Date.parse(i.closing.closes_at) - i.now;
    if (ms > 0 && ms <= 2 * DAY) {
      const n = i.closing.unplaced;
      return { kind: "closing", title: label(i.closing) + " closes in " + hoursLeft(i.closing.closes_at, i.now) + "h", body: hi + " You have " + n + " " + (n === 1 ? "pick" : "picks") + " not placed yet.", href: "/play/" + i.closing.slug, cta: "Place your picks" };
    }
  }
  // 4. Points expiring within 14 days
  if (i.pointsExpiring > 0 && i.pointsExpireAt) {
    const ms = Date.parse(i.pointsExpireAt) - i.now;
    if (ms > 0 && ms <= 14 * DAY) {
      const d = Math.max(1, Math.ceil(ms / DAY));
      return { kind: "points", title: i.pointsExpiring + " points expire in " + d + (d === 1 ? " day" : " days"), body: hi + " Check your rewards before they lapse.", href: "/account/rewards", cta: "View rewards" };
    }
  }
  // 5. Generic
  const bits: string[] = [];
  if (i.level) bits.push("Level: " + i.level + ".");
  const ds = dailyStreakFrom(i.dailyDays, i.today);
  if (ds > 0) bits.push("Daily streak: " + ds + (ds === 1 ? " day." : " days."));
  if (i.streak > 0) bits.push("Round streak: " + i.streak + ".");
  return { kind: "generic", title: hi, body: bits.length ? bits.join(" ") : "Good to see you again.", href: "/account", cta: "Your account" };
}

// Live activity pop-ups: pure formatting + anonymisation (unit tested). Real data only.

export type ActivityEvent = {
  kind: "order" | "daily" | "milestone";
  at: string;
  first: string | null;
  initial: string | null;
  round: string | null;
  tickets: number | null;
  distance: number | null;
  milestone: number | null;
  day: string | null;
};

export const MIN_EVENTS = 3;            // fewer than this in 7 days: show nothing
export const MAX_PER_SESSION = 4;
export const GAP_MS = 45_000;
export const HIDE_KEY = "edge-activity-hidden";

/** Paths where no pop-ups/cards may appear (game views, money flow, admin). */
export function quietPath(path: string): boolean {
  return /^\/(cart|basket|checkout|admin|daily|practice|free-play|play\/|auth|join|verify)/.test(path) || path === "/play/";
}

/** "Thandi M." / "Thandi" / "A player". Never a surname, never anything email-like. */
export function displayName(first: string | null | undefined, initial: string | null | undefined): string {
  const f = (first ?? "").trim().split(/\s+/)[0] ?? "";
  if (!f || f.includes("@") || /\d/.test(f) || f.length > 24) return "A player";
  const name = f.charAt(0).toUpperCase() + f.slice(1);
  const i = (initial ?? "").trim().charAt(0);
  return /[A-Za-z\u00C0-\u024F]/.test(i) ? name + " " + i.toUpperCase() + "." : name;
}

export function relTime(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return m + (m === 1 ? " min ago" : " mins ago");
  const h = Math.round(m / 60);
  if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
  const d = Math.round(h / 24);
  return d + (d === 1 ? " day ago" : " days ago");
}

export function formatActivity(e: ActivityEvent, now: number, today: string): { text: string; when: string } | null {
  const who = displayName(e.first, e.initial);
  const when = relTime(e.at, now);
  if (e.kind === "order" && e.round && e.tickets && e.tickets > 0) {
    return { text: who + " entered " + e.round + " with " + e.tickets + (e.tickets === 1 ? " ticket" : " tickets"), when };
  }
  if (e.kind === "daily" && e.distance != null) {
    return { text: who + " got within " + e.distance + "px in " + (e.day === today ? "today's daily" : "a daily challenge"), when };
  }
  if (e.kind === "milestone" && e.round && e.milestone) {
    return { text: e.round + " just passed " + e.milestone.toLocaleString("en-ZA") + " tickets", when };
  }
  return null;
}

/** Events to cycle through, or [] when there isn't enough real activity to be honest about. */
export function usableEvents(events: ActivityEvent[], now: number, today: string): { text: string; when: string }[] {
  const out = events.map((e) => formatActivity(e, now, today)).filter((x): x is { text: string; when: string } => !!x);
  return out.length >= MIN_EVENTS ? out : [];
}

/** Forced fixture for local rendering only (never used on a deployed host). */
export const FIXTURE: ActivityEvent[] = [
  { kind: "order", at: new Date(Date.now() - 4 * 60_000).toISOString(), first: "Thandi", initial: "M", round: "Golden Hour", tickets: 3, distance: null, milestone: null, day: null },
  { kind: "daily", at: new Date(Date.now() - 20 * 60_000).toISOString(), first: "Sipho", initial: "K", round: null, tickets: null, distance: 12, milestone: null, day: null },
  { kind: "milestone", at: new Date(Date.now() - 60 * 60_000).toISOString(), first: null, initial: null, round: "Golden Hour", tickets: null, distance: null, milestone: 100, day: null },
];

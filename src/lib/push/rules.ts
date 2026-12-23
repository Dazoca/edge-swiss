// Push rules: dedupe keys, daily cap, dead-subscription detection (unit tested).

export type PushKind = "results" | "daily" | "closing" | "test";

export function dedupeKey(kind: PushKind, userId: string, ref: string): string {
  return kind + ":" + ref + ":" + userId;
}

/** 1 push per user per SAST day, except results (and admin tests). */
export function capAllows(kind: PushKind, sentTodayKinds: PushKind[]): boolean {
  if (kind === "results" || kind === "test") return true;
  return !sentTodayKinds.some((k) => k === "daily" || k === "closing");
}

/** Subscriptions that are gone for good and must be deleted. */
export function isDeadSubscription(status: number | undefined): boolean {
  return status === 404 || status === 410;
}

/** Responsible play: notices may never talk about buying/spending/discounts. */
const BANNED = /\b(buy|buying|bought|spend|spending|discount|deal|sale|offer|cheap|bonus|deposit|% off|top up)\b/i;
export function isResponsibleCopy(...texts: string[]): boolean {
  return texts.every((t) => !BANNED.test(t));
}

export function sastDay(now = Date.now()): string {
  return new Date(now + 2 * 3_600_000).toISOString().slice(0, 10);
}

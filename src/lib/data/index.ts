import { COMPETITIONS, PRIZES } from "./store";
import type { Competition, Prize } from "./types";

export function listPrizes(): Prize[] {
  return PRIZES;
}

export function listCompetitions(): Competition[] {
  return COMPETITIONS;
}

export function getCompetition(slug: string): Competition | undefined {
  return COMPETITIONS.find((c) => c.slug === slug);
}

export function getPrize(slug: string): Prize | undefined {
  return PRIZES.find((p) => p.slug === slug);
}

export function liveCompetition(): Competition {
  return COMPETITIONS.find((c) => c.status === "live") ?? COMPETITIONS[0];
}

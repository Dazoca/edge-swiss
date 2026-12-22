export type JudgingMark = { slot: number; name: string | null; markedAt: string; x?: number; y?: number };
export type JudgingPick = { id: string; number: string; x: number; y: number; distance: number; rank: number; lockedAt: string | null; prizeId: string | null; prizeName: string | null };
export type JudgingResult = {
  /** The prize won: the winning ticket's prize. */
  prizeId: string | null; prizeName: string | null;
  status: "provisional" | "confirmed"; judgedX: number; judgedY: number; ticketCount: number; distance: number | null;
  winningTicketId: string | null; tieBreakStage: string; needsPanelVote: boolean; excluded: number; top: JudgingPick[];
  computedAt: string | null; confirmedAt: string | null; rankingSha256: string | null;
};
export type JudgingView = {
  competition: { id: string; number: string; title: string | null; slug: string; status: string; closesAt: string };
  image: null | { src: string; width: number; height: number; sha256: string | null; answerSrc: string | null; sha256Answer: string | null; focus: { x: number; y: number } | null };
  marks: JudgingMark[]; ticketCount: number;
  /** The prizes in this period, with ticket price and ticket count. */
  prizes: { id: string; slug: string; name: string; priceCents: number; tickets: number }[];
  result: JudgingResult | null;
};

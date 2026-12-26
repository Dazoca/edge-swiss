export const VERIFICATION = ["pending", "verified", "failed"] as const;
export const PRIZE_CHOICE = ["prize", "cash"] as const;
export const FULFILMENT = ["pending", "in_progress", "delivered", "cash_paid"] as const;

export type WinnerForm = {
  displayName: string;
  headline: string;
  story: string;
  town: string;
  consent: boolean;
  photos: string[];
  /** Handover video (public URL in the winner-images bucket), optional. */
  videoUrl: string;
  videoPoster: string;
  videoCaption: string;
  verificationStatus: (typeof VERIFICATION)[number];
  prizeChoice: (typeof PRIZE_CHOICE)[number] | null;
  fulfilmentStatus: (typeof FULFILMENT)[number];
  notes: string;
};

export type WinnerView = {
  competitionId: string;
  competitionStatus: string;
  slug: string;
  publishedAt: string | null;
  /** The prize won: the prize the winning ticket was bought for. */
  prize: { id: string; name: string } | null;
  ticket: { id: string; number: string; pickX: number; pickY: number; lockedAt: string | null } | null;
  player: { id: string; name: string; email: string | null; phone: string | null; publicityConsent: boolean } | null;
  judged: { x: number; y: number };
  distance: number | null;
  form: WinnerForm;
  saved: boolean;
  missing: string[]; // reasons Publish is blocked
};

/** Default public name: first name + last initial (privacy). */
export function shortName(first?: string | null, last?: string | null) {
  const f = (first ?? "").trim();
  const l = (last ?? "").trim();
  return [f, l ? `${l[0].toUpperCase()}.` : ""].filter(Boolean).join(" ");
}

export function publishBlockers(f: Pick<WinnerForm, "consent" | "photos" | "headline" | "story" | "displayName">) {
  const m: string[] = [];
  if (!f.consent) m.push("Consent to publish not ticked");
  if (!f.photos.length) m.push("At least one winner photo");
  if (!f.headline.trim()) m.push("Headline");
  if (!f.story.trim()) m.push("Quote / story");
  if (!f.displayName.trim()) m.push("Display name");
  return m;
}

/**
 * ⚠️ MOCK DATA — placeholder past winners for the home page carousel.
 *
 * These people are NOT real. Swap this file for published winners
 * (e.g. a query on published results) before launch. Keep the shape
 * of `PastWinner` and the carousel will keep working unchanged.
 * No real photographs of people: `photo` stays undefined until consent exists.
 */
export type PastWinner = {
  id: string;
  /** First name + last initial, e.g. "Thandi M." */
  name: string;
  town: string;
  prize: string;
  /** Short hero word for the prize, set huge, e.g. "Polo GTI" */
  prizeWord: string;
  /** Prize slug in the catalogue; its uploaded photo is used when one exists. */
  prizeSlug?: string;
  /** Optional explicit prize image URL. Undefined + no catalogue photo = styled type only. */
  prizeImage?: string;
  /** Competition number as displayed, e.g. "N°014" */
  competition: string;
  /** ISO date the result was published */
  date: string;
  /** Winning ticket number as displayed */
  ticket: string;
  /** Distance (px) between the winning pick and the judged ball. MOCK. */
  distancePx: number;
  /** Optional public path to a consented photo of the winner. */
  photo?: string;
};

export const IS_MOCK_PAST_WINNERS = true;

export const PAST_WINNERS: PastWinner[] = [
  { id: "mock-1", name: "Thandi M.", town: "Durban", prize: "VW Polo GTI", prizeWord: "Polo GTI", prizeSlug: "vw-polo-gti", competition: "N°014", date: "2026-11-28", ticket: "T-014-08231", distancePx: 3.4 },
  { id: "mock-2", name: "Pieter V.", town: "Stellenbosch", prize: "Rolex Submariner", prizeWord: "Submariner", prizeSlug: "rolex-submariner-date", competition: "N°013", date: "2026-11-14", ticket: "T-013-04417", distancePx: 1.8 },
  { id: "mock-3", name: "Sibusiso K.", town: "Soweto", prize: "R250 000 cash", prizeWord: "R250 000", prizeSlug: "cash-r100k", competition: "N°012", date: "2026-10-31", ticket: "T-012-11906", distancePx: 5.1 },
  { id: "mock-4", name: "Aisha P.", town: "Gqeberha", prize: "Apple Setup Pro", prizeWord: "Apple Pro", prizeSlug: "apple-setup-pro", competition: "N°011", date: "2026-10-17", ticket: "T-011-02385", distancePx: 2.6 },
  { id: "mock-5", name: "Johan D.", town: "Pretoria", prize: "Maldives, seven nights", prizeWord: "Maldives", prizeSlug: "maldives-7-nights", competition: "N°010", date: "2026-10-03", ticket: "T-010-07752", distancePx: 4.3 },
  { id: "mock-6", name: "Lerato N.", town: "Bloemfontein", prize: "1oz Krugerrand ×5", prizeWord: "Krugerrand", prizeSlug: "gold-krugerrand-10oz", competition: "N°009", date: "2026-09-19", ticket: "T-009-05510", distancePx: 0.9 },
];

/** Public slug used by /winners/<slug> for the fixture archive (until real results exist). */
export const pastWinnerSlug = (w: PastWinner) => w.id.replace(/^mock-/, "n");

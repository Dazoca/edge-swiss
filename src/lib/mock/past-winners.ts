/**
 * ⚠️ MOCK DATA — placeholder past winners for the home page carousel.
 *
 * These people are NOT real. Swap this file for published winners
 * (e.g. a query on published results) before launch. Keep the shape
 * of `PastWinner` and the carousel will keep working unchanged.
 * No real photographs: `photo` stays undefined until consent exists.
 */
export type PastWinner = {
  id: string;
  /** First name + last initial, e.g. "Thandi M." */
  name: string;
  town: string;
  prize: string;
  /** Competition number as displayed, e.g. "N°014" */
  competition: string;
  /** ISO date the result was published */
  date: string;
  /** Optional public path to a consented photo. Undefined = initials placeholder. */
  photo?: string;
};

export const IS_MOCK_PAST_WINNERS = true;

export const PAST_WINNERS: PastWinner[] = [
  { id: "mock-1", name: "Thandi M.", town: "Durban", prize: "VW Polo GTI", competition: "N°014", date: "2026-11-28" },
  { id: "mock-2", name: "Pieter V.", town: "Stellenbosch", prize: "Rolex Submariner", competition: "N°013", date: "2026-11-14" },
  { id: "mock-3", name: "Sibusiso K.", town: "Soweto", prize: "R250 000 cash", competition: "N°012", date: "2026-10-31" },
  { id: "mock-4", name: "Aisha P.", town: "Gqeberha", prize: "Apple Setup Pro", competition: "N°011", date: "2026-10-17" },
  { id: "mock-5", name: "Johan D.", town: "Pretoria", prize: "Mauritius for two", competition: "N°010", date: "2026-10-03" },
  { id: "mock-6", name: "Lerato N.", town: "Bloemfontein", prize: "1oz Krugerrand ×5", competition: "N°009", date: "2026-09-19" },
];

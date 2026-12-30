import { describe, expect, it } from "vitest";
import { storyParts } from "./story";

const D = "Some shapes never needed improving. It has been rebuilt. It arrives licensed. Take it to Sani Pass.";
describe("storyParts", () => {
  it("keeps every word, in order, whatever the number of photos", () => {
    for (let n = 1; n <= 9; n++) { const p = storyParts(D, n); expect(p).toHaveLength(n); expect(p.filter(Boolean).join(" ")).toBe(D); }
  });
  it("starts with words when there are more photos than sentences", () => expect(storyParts("One. Two.", 4)).toEqual(["One.", "Two.", "", ""]));
  it("does not split numbers", () => expect(storyParts("The 2.0 TSI. 147 kW.", 2)).toEqual(["The 2.0 TSI.", "147 kW."]));
  it("copes with no words", () => expect(storyParts("", 2)).toEqual(["", ""]));
});

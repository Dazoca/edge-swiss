import { describe, expect, it } from "vitest";
import { cardSizes } from "./card-layout";

const span = (z: string) => (z.startsWith("full") ? [12, 1] : z.startsWith("half") || z.startsWith("big") ? [6, 2] : z.startsWith("tall") ? [3, 2] : z.startsWith("wide") ? [6, 1] : [3, 1]);

describe("cardSizes", () => {
  it("gives every card a size and fills whole rows, for any number of prizes", () => {
    for (let n = 1; n <= 60; n++) {
      const z = cardSizes(n);
      expect(z).toHaveLength(n);
      expect(z.reduce((a, s) => a + span(s)[0] * span(s)[1], 0) % 12).toBe(0);
    }
  });
});

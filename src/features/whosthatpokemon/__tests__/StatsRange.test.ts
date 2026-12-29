import { describe, expect, it } from "vitest";
import { computeStatRange, formatStatRange } from "../StatsRange";

describe("computeStatRange", () => {
  it("returns unbounded range when guessedValues is empty", () => {
    expect(computeStatRange([], 5)).toEqual({ min: -Infinity, max: Infinity });
  });

  it("tightens both bounds across out-of-order guesses without looser values overwriting tighter ones", () => {
    expect(computeStatRange([50, 60, 20, 10, 45, 35], 40)).toEqual({
      min: 35,
      max: 45,
    });
  });

  it("locks range to exact target when matched before or after other guesses", () => {
    expect(computeStatRange([4, 7, 2], 4)).toEqual({ min: 4, max: 4 });
    expect(computeStatRange([2, 8, 4, 6], 4)).toEqual({ min: 4, max: 4 });
  });
});

describe("formatStatRange", () => {
  it("handles unbounded, single-sided, and exact bounds", () => {
    expect(formatStatRange({ min: -Infinity, max: Infinity })).toBe("???");
    expect(formatStatRange({ min: -Infinity, max: 5 })).toBe("??? - 5");
    expect(formatStatRange({ min: 2, max: Infinity })).toBe("2 - ???");
    expect(formatStatRange({ min: 3, max: 3 })).toBe("3");
  });
});

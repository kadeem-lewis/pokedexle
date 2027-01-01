import { describe, expect, it } from "vitest";
import { dailyStatsSubmitSchema } from "../dailyStats.schema";

describe("dailyStatsSubmitSchema", () => {
  it("requires non-null guesses for wins and null guesses for losses", () => {
    expect(
      dailyStatsSubmitSchema.safeParse({ day: 1, mode: "classic", won: true, guesses: 3 }).success,
    ).toBe(true);
    expect(
      dailyStatsSubmitSchema.safeParse({ day: 1, mode: "classic", won: false, guesses: null })
        .success,
    ).toBe(true);

    expect(
      dailyStatsSubmitSchema.safeParse({ day: 1, mode: "classic", won: true, guesses: null })
        .success,
    ).toBe(false);
    expect(
      dailyStatsSubmitSchema.safeParse({ day: 1, mode: "classic", won: false, guesses: 3 }).success,
    ).toBe(false);
  });
});

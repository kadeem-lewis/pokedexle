import { describe, expect, it } from "vitest";
import { getDatesBetweenExclusive } from "../Date";

describe("getDatesBetweenExclusive", () => {
  it("returns empty array for same date or consecutive days", () => {
    expect(getDatesBetweenExclusive("2026-12-10", "2026-12-10")).toEqual([]);
    expect(getDatesBetweenExclusive("2026-12-10", "2026-12-11")).toEqual([]);
    expect(getDatesBetweenExclusive("2026-12-11", "2026-12-10")).toEqual([]);
  });

  it("enumerates missed yyyy-MM-dd dates across month and year boundaries", () => {
    expect(getDatesBetweenExclusive("2026-12-10", "2026-12-13")).toEqual([
      "2026-12-11",
      "2026-12-12",
    ]);
    expect(getDatesBetweenExclusive("2026-12-30", "2027-01-02")).toEqual([
      "2026-12-31",
      "2027-01-01",
    ]);
  });

  it("returns empty array when either date string is invalid", () => {
    expect(getDatesBetweenExclusive("invalid", "2026-12-13")).toEqual([]);
    expect(getDatesBetweenExclusive("2026-12-10", "2026-02-30")).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { getArchiveNavHrefs } from "../ArchiveNav";

const TODAY = "2026-12-08";

describe("getArchiveNavHrefs", () => {
  it("returns null prev on the first puzzle and targets /{mode}/$day for next", () => {
    expect(
      getArchiveNavHrefs(
        { prevDay: null, nextPuzzle: { day: 2, date: "2026-12-07" } },
        "classic",
        TODAY,
      ),
    ).toEqual({
      prev: null,
      next: { to: "/classic/$day", params: { day: "2" } },
    });
  });

  it("targets /{mode} without params when the next puzzle is today", () => {
    expect(
      getArchiveNavHrefs({ prevDay: 1, nextPuzzle: { day: 3, date: TODAY } }, "classic", TODAY),
    ).toEqual({
      prev: { to: "/classic/$day", params: { day: "1" } },
      next: { to: "/classic" },
    });
  });

  it("returns null next on the latest puzzle", () => {
    expect(getArchiveNavHrefs({ prevDay: 2, nextPuzzle: null }, "whosthatpokemon", TODAY)).toEqual({
      prev: { to: "/whosthatpokemon/$day", params: { day: "2" } },
      next: null,
    });
  });
});

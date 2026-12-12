import { describe, expect, it } from "vitest";
import { getArchiveNavHrefs } from "../ArchiveNav";

const TODAY = "2026-12-08";

describe("getArchiveNavHrefs", () => {
  it("returns null prevHref on the first puzzle and links next to /{mode}/{day}", () => {
    expect(
      getArchiveNavHrefs(
        { prevDay: null, nextPuzzle: { day: 2, date: "2026-12-07" } },
        "classic",
        TODAY,
      ),
    ).toEqual({
      prevHref: null,
      nextHref: "/classic/2",
    });
  });

  it("links nextHref to /{mode} without day when the next puzzle is today", () => {
    expect(
      getArchiveNavHrefs(
        { prevDay: 1, nextPuzzle: { day: 3, date: TODAY } },
        "classic",
        TODAY,
      ),
    ).toEqual({
      prevHref: "/classic/1",
      nextHref: "/classic",
    });
  });

  it("returns null nextHref on the latest puzzle", () => {
    expect(
      getArchiveNavHrefs(
        { prevDay: 2, nextPuzzle: null },
        "whosthatpokemon",
        TODAY,
      ),
    ).toEqual({
      prevHref: "/whosthatpokemon/2",
      nextHref: null,
    });
  });
});

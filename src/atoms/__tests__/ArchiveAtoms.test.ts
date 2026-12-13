import "fake-indexeddb/auto";
import { createStore } from "jotai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pokemonIds } from "@/constants/pokedex";
import { db } from "@/db/db.model";
import { recordDailyGuess } from "@/db/dailyService";
import {
  archiveAtom,
  archiveModeAtom,
  formatArchiveDate,
  parseArchiveMode,
} from "../ArchiveAtoms";

const MOCK_IDS = pokemonIds.slice(0, 4);
const TODAY = "2026-12-08";

describe("ArchiveAtoms", () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 8, 12));
    await db.dailies.clear();
    await db.progress.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("parseArchiveMode accepts valid daily modes and falls back to classic", () => {
    expect(parseArchiveMode("classic")).toBe("classic");
    expect(parseArchiveMode("whosthatpokemon")).toBe("whosthatpokemon");
    expect(parseArchiveMode("classicUnlimited")).toBe("classic");
    expect(parseArchiveMode("invalid")).toBe("classic");
    expect(parseArchiveMode(null)).toBe("classic");
  });

  it("formatArchiveDate turns yyyy-MM-dd into a readable date string", () => {
    expect(formatArchiveDate("2026-11-06")).toBe("November 6th, 2026");
  });

  it("archiveAtom is undefined before subscribing", () => {
    const store = createStore();
    expect(store.get(archiveAtom)).toBeUndefined();
  });

  it("loads archive items for the active mode, excludes today, updates live, and switches modes", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-11-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 3, date: TODAY, mode: "classic", pokemonId: MOCK_IDS[2] },
      {
        day: 1,
        date: "2026-11-06",
        mode: "whosthatpokemon",
        pokemonId: MOCK_IDS[3],
      },
    ]);

    const store = createStore();
    const unsub = store.sub(archiveAtom, () => {});

    await vi.waitFor(() => {
      expect(store.get(archiveAtom)).toHaveLength(2);
    });

    expect(store.get(archiveAtom)).toEqual([
      {
        day: 1,
        date: "2026-11-06",
        mode: "classic",
        pokemonId: MOCK_IDS[0],
        completed: false,
        dayStr: "1",
        formattedDate: "November 6th, 2026",
      },
      {
        day: 2,
        date: "2026-12-07",
        mode: "classic",
        pokemonId: MOCK_IDS[1],
        completed: false,
        dayStr: "2",
        formattedDate: "December 7th, 2026",
      },
    ]);

    // Completing day 1 updates archiveAtom live via Dexie liveQuery.
    await recordDailyGuess({
      mode: "classic",
      date: "2026-11-06",
      guessedId: MOCK_IDS[0],
      currentDate: TODAY,
    });

    await vi.waitFor(() => {
      expect(store.get(archiveAtom)?.[0]?.completed).toBe(true);
    });

    // Switching archiveModeAtom switches the liveQuery to the new mode.
    store.set(archiveModeAtom, "whosthatpokemon");

    await vi.waitFor(() => {
      expect(store.get(archiveAtom)).toEqual([
        {
          day: 1,
          date: "2026-11-06",
          mode: "whosthatpokemon",
          pokemonId: MOCK_IDS[3],
          completed: false,
          dayStr: "1",
          formattedDate: "November 6th, 2026",
        },
      ]);
    });

    unsub();
  });
});

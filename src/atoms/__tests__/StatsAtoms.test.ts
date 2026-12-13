import "fake-indexeddb/auto";
import { createStore } from "jotai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pokemonIds } from "@/constants/pokedex";
import { db } from "@/db/db.model";
import {
  classicDailyAtom,
  classicDayAtom,
  whosthatpokemonDailyAtom,
} from "../DailyAtoms";
import { addGuessedItemAtom } from "../GameAtoms";
import {
  GLOBAL_STREAK_STORAGE_KEY,
  globalStreakAtom,
  modeStatsAtomsByMode,
  parseStatsMode,
  validateStreakAtom,
} from "../StatsAtoms";

const MOCK_IDS = pokemonIds.slice(0, 6);
const TODAY = "2026-12-10";
const ARCHIVE_DATE = "2026-12-05";

describe("StatsAtoms", () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 10, 12));
    localStorage.clear();
    await db.dailies.clear();
    await db.progress.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("updates modeStatsAtom and globalStreakAtom on live daily completion, and ignores archive completions", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: ARCHIVE_DATE, mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 5, date: TODAY, mode: "classic", pokemonId: MOCK_IDS[1] },
      {
        day: 5,
        date: TODAY,
        mode: "whosthatpokemon",
        pokemonId: MOCK_IDS[2],
      },
    ]);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              day: 5,
              mode: "classic",
              plays: 1,
              wins: 1,
              losses: 0,
              winRate: 100,
              averageGuesses: 1,
              guesses: {
                "1": 1,
                "2": 0,
                "3": 0,
                "4": 0,
                "5": 0,
                "6": 0,
                x: 0,
              },
            }),
            { status: 200 },
          ),
        ),
      ),
    );

    const store = createStore();
    const unsubClassicStats = store.sub(modeStatsAtomsByMode.classic, () => {});
    const unsubWtpStats = store.sub(
      modeStatsAtomsByMode.whosthatpokemon,
      () => {},
    );
    const unsubStreak = store.sub(globalStreakAtom, () => {});
    const unsubClassic = store.sub(classicDailyAtom, () => {});
    const unsubWtp = store.sub(whosthatpokemonDailyAtom, () => {});

    await vi.waitFor(() => {
      expect(store.get(modeStatsAtomsByMode.classic)?.plays).toBe(0);
      expect(store.get(classicDailyAtom)?.puzzle.day).toBe(5);
      expect(store.get(whosthatpokemonDailyAtom)?.puzzle.day).toBe(5);
    });

    // Switch to archive day 1 and complete it: must not affect stats or streak
    store.set(classicDayAtom, 1);
    await vi.waitFor(() => {
      expect(store.get(classicDailyAtom)?.puzzle.day).toBe(1);
    });
    await store.set(addGuessedItemAtom, MOCK_IDS[0], "classic");

    expect(store.get(modeStatsAtomsByMode.classic)?.plays).toBe(0);
    expect(store.get(globalStreakAtom).currentStreak).toBe(0);

    // Switch back to today's classic daily and solve it in 1 guess
    store.set(classicDayAtom, null);
    await vi.waitFor(() => {
      expect(store.get(classicDailyAtom)?.puzzle.day).toBe(5);
    });
    await store.set(addGuessedItemAtom, MOCK_IDS[1], "classic");

    await vi.waitFor(() => {
      expect(store.get(modeStatsAtomsByMode.classic)?.plays).toBe(1);
    });
    expect(store.get(modeStatsAtomsByMode.classic)?.wins).toBe(1);
    expect(store.get(modeStatsAtomsByMode.classic)?.guesses["1"]).toBe(1);

    const streakAfterClassic = store.get(globalStreakAtom);
    expect(streakAfterClassic.currentStreak).toBe(1);
    expect(streakAfterClassic.maxStreak).toBe(1);
    expect(streakAfterClassic.streakFreezes).toBe(1);
    expect(streakAfterClassic.lastPlayedDate).toBe(TODAY);

    const rawStored = localStorage.getItem(GLOBAL_STREAK_STORAGE_KEY);
    expect(rawStored).not.toBeNull();
    expect(JSON.parse(rawStored!)).toMatchObject({
      currentStreak: 1,
      streakFreezes: 1,
    });

    // Solve today's whosthatpokemon daily too: whosthatpokemon stats update, global streak stays 1
    await store.set(addGuessedItemAtom, MOCK_IDS[2], "whosthatpokemon");
    expect(store.get(globalStreakAtom).currentStreak).toBe(1);

    await vi.waitFor(() => {
      expect(store.get(modeStatsAtomsByMode.whosthatpokemon)?.plays).toBe(1);
    });

    unsubClassicStats();
    unsubWtpStats();
    unsubStreak();
    unsubClassic();
    unsubWtp();
  });

  it("validates missed days on visit via validateStreakAtom and persists frozenDates", () => {
    localStorage.setItem(
      GLOBAL_STREAK_STORAGE_KEY,
      JSON.stringify({
        currentStreak: 4,
        maxStreak: 4,
        streakFreezes: 2,
        frozenDates: [],
        lastPlayedDate: "2026-12-08",
        lastValidatedDate: "2026-12-08",
        hasEarnedFirstFreeze: true,
        daysSinceLastFreeze: 3,
      }),
    );

    const store = createStore();
    const unsubStreak = store.sub(globalStreakAtom, () => {});

    store.set(validateStreakAtom, TODAY);

    const updated = store.get(globalStreakAtom);
    expect(updated.currentStreak).toBe(4);
    expect(updated.streakFreezes).toBe(1);
    expect(updated.frozenDates).toEqual(["2026-12-09"]);
    expect(updated.lastValidatedDate).toBe(TODAY);

    unsubStreak();
  });

  it("parseStatsMode accepts valid daily modes and falls back to classic", () => {
    expect(parseStatsMode("classic")).toBe("classic");
    expect(parseStatsMode("whosthatpokemon")).toBe("whosthatpokemon");
    expect(parseStatsMode("classicUnlimited")).toBe("classic");
    expect(parseStatsMode("invalid")).toBe("classic");
    expect(parseStatsMode(null)).toBe("classic");
  });
});

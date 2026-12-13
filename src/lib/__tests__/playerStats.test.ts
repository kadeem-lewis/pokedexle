import { describe, expect, it } from "vitest";
import type { ProgressEntry } from "@/db/db.model";
import { GameStatus } from "@/db/db.model";
import {
  applyDailyCompletionToStreak,
  computeModeStats,
  createDefaultStreakState,
  FREEZE_AWARD_INTERVAL_DAYS,
  MAX_STREAK_FREEZES,
  validateStreakState,
} from "../playerStats";

function makeProgress(
  overrides: Partial<ProgressEntry> = {},
): ProgressEntry {
  return {
    day: 1,
    date: "2026-12-10",
    mode: "classic",
    guessedIds: [25],
    attempts: 6,
    state: GameStatus.WON,
    countsTowardDailyStats: true,
    ...overrides,
  };
}

describe("computeModeStats", () => {
  it("computes wins, losses, winRate, averageGuesses, and guess distribution", () => {
    const entries: ProgressEntry[] = [
      makeProgress({ day: 1, guessedIds: [1], state: GameStatus.WON }),
      makeProgress({ day: 2, guessedIds: [1, 2, 3], state: GameStatus.WON }),
      makeProgress({
        day: 3,
        guessedIds: [1, 2, 3, 4, 5, 6],
        state: GameStatus.LOST,
      }),
      // Active and archive games must be excluded
      makeProgress({ day: 4, guessedIds: [1], state: GameStatus.ACTIVE }),
      makeProgress({
        day: 5,
        guessedIds: [1],
        state: GameStatus.WON,
        countsTowardDailyStats: false,
      }),
      makeProgress({
        day: 6,
        guessedIds: [1, 2, 3, 4, 5, 6],
        state: GameStatus.LOST,
        countsTowardDailyStats: false,
      }),
    ];

    const stats = computeModeStats(entries);

    expect(stats.plays).toBe(3);
    expect(stats.wins).toBe(2);
    expect(stats.losses).toBe(1);
    expect(stats.winRate).toBeCloseTo((2 / 3) * 100);
    expect(stats.averageGuesses).toBe(2);
    expect(stats.guesses).toEqual({
      "1": 1,
      "2": 0,
      "3": 1,
      "4": 0,
      "5": 0,
      "6": 0,
      x: 1,
    });
  });

  it("returns zeroes and null averageGuesses when no completed live games exist", () => {
    const stats = computeModeStats([
      makeProgress({ countsTowardDailyStats: false }),
    ]);

    expect(stats).toEqual({
      plays: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      averageGuesses: null,
      guesses: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0, "6": 0, x: 0 },
    });
  });
});

describe("streak & streak freeze rules", () => {
  it("awards 1 freeze on the very first completion on the site and increments streak once per day", () => {
    const initial = createDefaultStreakState();
    const afterFirst = applyDailyCompletionToStreak(initial, "2026-12-10");

    expect(afterFirst).toEqual({
      currentStreak: 1,
      maxStreak: 1,
      streakFreezes: 1,
      frozenDates: [],
      lastPlayedDate: "2026-12-10",
      lastValidatedDate: "2026-12-10",
      hasEarnedFirstFreeze: true,
      daysSinceLastFreeze: 0,
    });

    // Completing a second mode on the same day does not double-increment streak or days
    const afterSecondSameDay = applyDailyCompletionToStreak(
      afterFirst,
      "2026-12-10",
    );
    expect(afterSecondSameDay).toEqual(afterFirst);
  });

  it("awards subsequent freezes every 7 active days played and caps at 2", () => {
    let state = applyDailyCompletionToStreak(
      createDefaultStreakState(),
      "2026-12-01",
    );
    expect(state.streakFreezes).toBe(1);

    // Next 6 active days (days 1..6 since first freeze): still 1 freeze
    for (let day = 2; day <= FREEZE_AWARD_INTERVAL_DAYS; day++) {
      const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
      state = applyDailyCompletionToStreak(state, dateStr);
      expect(state.streakFreezes).toBe(1);
    }
    expect(state.daysSinceLastFreeze).toBe(6);

    // 7th active day since first freeze awards 2nd freeze and resets counter
    state = applyDailyCompletionToStreak(state, "2026-12-08");
    expect(state.streakFreezes).toBe(2);
    expect(state.daysSinceLastFreeze).toBe(0);
    expect(state.currentStreak).toBe(8);
    expect(state.maxStreak).toBe(8);

    // Playing 7 more active days while already at max 2 keeps freezes capped at 2
    for (let day = 9; day <= 15; day++) {
      const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
      state = applyDailyCompletionToStreak(state, dateStr);
    }
    expect(state.streakFreezes).toBe(MAX_STREAK_FREEZES);
    expect(state.daysSinceLastFreeze).toBe(0);
  });

  it("consumes streak freezes on missed days, records yyyy-MM-dd in frozenDates, and preserves streak", () => {
    const state = {
      ...createDefaultStreakState(),
      currentStreak: 5,
      maxStreak: 5,
      streakFreezes: 2,
      lastPlayedDate: "2026-12-10",
      lastValidatedDate: "2026-12-10",
      hasEarnedFirstFreeze: true,
      daysSinceLastFreeze: 4,
    };

    // Visit on 2026-12-13 (missed 12-11 and 12-12)
    const { nextState, changed } = validateStreakState(state, "2026-12-13");
    expect(changed).toBe(true);
    expect(nextState.currentStreak).toBe(5);
    expect(nextState.streakFreezes).toBe(0);
    expect(nextState.frozenDates).toEqual(["2026-12-11", "2026-12-12"]);
    expect(nextState.lastValidatedDate).toBe("2026-12-13");

    // Re-validating later on the same day is a no-op
    const repeat = validateStreakState(nextState, "2026-12-13");
    expect(repeat.changed).toBe(false);

    // Completing on 2026-12-13 continues the preserved streak
    const afterPlay = applyDailyCompletionToStreak(nextState, "2026-12-13");
    expect(afterPlay.currentStreak).toBe(6);
    expect(afterPlay.maxStreak).toBe(6);
  });

  it("resets currentStreak to 0 when missed days exceed available freezes", () => {
    const state = {
      ...createDefaultStreakState(),
      currentStreak: 5,
      maxStreak: 7,
      streakFreezes: 1,
      lastPlayedDate: "2026-12-10",
      lastValidatedDate: "2026-12-10",
      hasEarnedFirstFreeze: true,
      daysSinceLastFreeze: 4,
    };

    // Missed 12-11 (uses 1 freeze) and 12-12 (no freeze left -> breaks)
    const { nextState, changed } = validateStreakState(state, "2026-12-13");
    expect(changed).toBe(true);
    expect(nextState.currentStreak).toBe(0);
    expect(nextState.maxStreak).toBe(7);
    expect(nextState.streakFreezes).toBe(0);
    expect(nextState.frozenDates).toEqual(["2026-12-11"]);
  });

  it("does not consume freezes when currentStreak is already 0", () => {
    const state = {
      ...createDefaultStreakState(),
      currentStreak: 0,
      maxStreak: 4,
      streakFreezes: 1,
      lastPlayedDate: "2026-12-01",
      lastValidatedDate: "2026-12-05",
      hasEarnedFirstFreeze: true,
      daysSinceLastFreeze: 2,
    };

    const { nextState, changed } = validateStreakState(state, "2026-12-10");
    expect(changed).toBe(true);
    expect(nextState.streakFreezes).toBe(1);
    expect(nextState.frozenDates).toEqual([]);
    expect(nextState.lastValidatedDate).toBe("2026-12-10");
  });
});

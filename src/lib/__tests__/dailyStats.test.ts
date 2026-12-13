import { describe, expect, it } from "vitest";
import { DailyMode } from "@/app/generated/prisma/enums";
import { DEFAULT_ATTEMPTS } from "@/constants";
import {
  createEmptyGuesses,
  formatDailyStats,
  getOrderedGuessEntries,
  normalizeGuesses,
} from "../dailyStats";

describe("dailyStats", () => {
  it("createEmptyGuesses creates keys 1..DEFAULT_ATTEMPTS plus x initialized to 0", () => {
    const empty = createEmptyGuesses();
    const expectedKeys = [
      ...Array.from({ length: DEFAULT_ATTEMPTS }, (_, i) => String(i + 1)),
      "x",
    ];
    expect(Object.keys(empty)).toEqual(expectedKeys);
    expect(Object.values(empty).every((count) => count === 0)).toBe(true);
  });

  it("normalizeGuesses fills missing keys and filters invalid entries while keeping higher numeric keys", () => {
    const normalized = normalizeGuesses(
      { "1": 3, "7": 2, x: 4, bogus: 99, "2": -1 },
      6,
    );

    expect(normalized).toEqual({
      "1": 3,
      "2": 0,
      "3": 0,
      "4": 0,
      "5": 0,
      "6": 0,
      "7": 2,
      x: 4,
    });
  });

  it("formatDailyStats handles null rows with zeroed counts and null averageGuesses", () => {
    const summary = formatDailyStats(12, DailyMode.classic, null);

    expect(summary).toEqual({
      day: 12,
      mode: DailyMode.classic,
      plays: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      averageGuesses: null,
      guesses: createEmptyGuesses(DEFAULT_ATTEMPTS),
    });
  });

  it("formatDailyStats computes plays, wins, losses, winRate, and winner averageGuesses", () => {
    const summary = formatDailyStats(5, DailyMode.whosthatpokemon, {
      plays: 6,
      wins: 4,
      guesses: { "1": 1, "3": 2, "6": 1, x: 2 },
    });

    // wins = 1 + 2 + 1 = 4, weighted = 1*1 + 3*2 + 6*1 = 13 -> avg = 3.25
    expect(summary.plays).toBe(6);
    expect(summary.wins).toBe(4);
    expect(summary.losses).toBe(2);
    expect(summary.winRate).toBeCloseTo((4 / 6) * 100);
    expect(summary.averageGuesses).toBeCloseTo(3.25);
  });

  it("getOrderedGuessEntries sorts numeric buckets numerically and places X last", () => {
    const ordered = getOrderedGuessEntries({
      x: 4,
      "10": 1,
      "2": 5,
      "1": 3,
    });

    expect(ordered).toEqual([
      { key: "1", label: "1", count: 3, isLoss: false },
      { key: "2", label: "2", count: 5, isLoss: false },
      { key: "10", label: "10", count: 1, isLoss: false },
      { key: "x", label: "X", count: 4, isLoss: true },
    ]);
  });
});

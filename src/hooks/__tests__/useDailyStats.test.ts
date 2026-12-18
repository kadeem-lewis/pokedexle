import "fake-indexeddb/auto";
import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DailyMode } from "@/app/generated/prisma/enums";
import { classicDayAtom } from "@/atoms/DailyAtoms";
import { dailyStatsMapAtom, getDailyStatsKey } from "@/atoms/DailyStatsAtoms";
import { pokemonIds } from "@/constants/pokedex";
import { db, GameStatus } from "@/db/db.model";
import { createEmptyGuesses, type DailyStatsSummary } from "@/lib/dailyStats";
import { useDailyStats } from "../useDailyStats";

const TODAY = "2026-12-08";

const SUMMARY: DailyStatsSummary = {
  day: 12,
  mode: DailyMode.classic,
  plays: 5,
  wins: 4,
  losses: 1,
  winRate: 80,
  averageGuesses: 3.0,
  guesses: { ...createEmptyGuesses(), "2": 1, "3": 2, "4": 1, x: 1 },
};

function createWrapper(store: ReturnType<typeof createStore>) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return React.createElement(Provider, { store }, children);
  };
}

describe("useDailyStats", () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 8, 12));
    await db.dailies.clear();
    await db.progress.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("fetches stats when a completed puzzle loads with an empty stats cache", async () => {
    await db.dailies.put({
      day: 12,
      date: TODAY,
      mode: DailyMode.classic,
      pokemonId: pokemonIds[0],
    });
    await db.progress.put({
      day: 12,
      date: TODAY,
      mode: DailyMode.classic,
      state: GameStatus.WON,
      guessedIds: [pokemonIds[0]],
      attempts: 6,
      countsTowardDailyStats: true,
      submittedAt: "2026-12-08T12:00:00.000Z",
    });

    let resolveFetch!: (res: Response) => void;
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );
    vi.stubGlobal("fetch", mockFetch);

    const store = createStore();
    store.set(classicDayAtom, 12);

    const { result } = renderHook(() => useDailyStats(DailyMode.classic), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.day).toBe(12);
      expect(result.current.isLoading).toBe(true);
    });
    expect(result.current.stats).toBeUndefined();
    expect(mockFetch).toHaveBeenCalledTimes(1);

    resolveFetch(new Response(JSON.stringify(SUMMARY), { status: 200 }));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.stats).toEqual(SUMMARY);
    });
  });

  it("skips fetching when stats for the active puzzle are already cached", async () => {
    await db.dailies.put({
      day: 12,
      date: TODAY,
      mode: DailyMode.classic,
      pokemonId: pokemonIds[0],
    });

    const mockFetch = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", mockFetch);

    const store = createStore();
    store.set(classicDayAtom, 12);
    store.set(dailyStatsMapAtom, {
      [getDailyStatsKey(DailyMode.classic, 12)]: SUMMARY,
    });

    const { result } = renderHook(() => useDailyStats(DailyMode.classic), {
      wrapper: createWrapper(store),
    });

    await waitFor(() => {
      expect(result.current.day).toBe(12);
      expect(result.current.stats).toEqual(SUMMARY);
    });
    expect(result.current.isLoading).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});

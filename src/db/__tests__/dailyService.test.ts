import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { pokemonIds } from "@/constants/pokedex";
import { DEFAULT_ATTEMPTS } from "@/constants";
import { db, GameStatus } from "../db.model";
import {
  fetchArchiveForMode,
  fetchDailyByDay,
  fetchDailyForMode,
  recordDailyGuess,
  submitDailyStats,
  syncDailies,
} from "../dailyService";

const MOCK_IDS = pokemonIds.slice(0, 8);

describe("dailyService", () => {
  beforeEach(async () => {
    await db.dailies.clear();
    await db.progress.clear();
    vi.restoreAllMocks();
  });

  it("fetches all dailies up to currentDate when Dexie is empty and stores them", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            day: 1,
            date: "2026-12-07",
            mode: "classic",
            pokemonId: MOCK_IDS[0],
          },
          {
            day: 1,
            date: "2026-12-07",
            mode: "whosthatpokemon",
            pokemonId: MOCK_IDS[1],
          },
          {
            day: 2,
            date: "2026-12-08",
            mode: "classic",
            pokemonId: MOCK_IDS[2],
          },
          {
            day: 2,
            date: "2026-12-08",
            mode: "whosthatpokemon",
            pokemonId: MOCK_IDS[3],
          },
        ]),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", mockFetch);

    const result = await syncDailies("2026-12-08");

    expect(result).toEqual({ synced: true, added: 4 });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith("/api/dailies?until=2026-12-08", {
      signal: undefined,
    });
    expect(await db.dailies.count()).toBe(4);
  });

  it("skips the network request when all modes are already synced up to currentDate", async () => {
    await db.dailies.bulkPut([
      { day: 2, date: "2026-12-08", mode: "classic", pokemonId: MOCK_IDS[0] },
      {
        day: 2,
        date: "2026-12-08",
        mode: "whosthatpokemon",
        pokemonId: MOCK_IDS[1],
      },
    ]);

    const mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);

    const result = await syncDailies("2026-12-08");

    expect(result).toEqual({ synced: false, added: 0 });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("requests only dates since the earliest per-mode latest date when Dexie is behind", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-12-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[1] },
      {
        day: 1,
        date: "2026-12-06",
        mode: "whosthatpokemon",
        pokemonId: MOCK_IDS[2],
      },
    ]);

    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            day: 2,
            date: "2026-12-07",
            mode: "whosthatpokemon",
            pokemonId: MOCK_IDS[3],
          },
          {
            day: 3,
            date: "2026-12-08",
            mode: "classic",
            pokemonId: MOCK_IDS[4],
          },
          {
            day: 3,
            date: "2026-12-08",
            mode: "whosthatpokemon",
            pokemonId: MOCK_IDS[5],
          },
        ]),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", mockFetch);

    const result = await syncDailies("2026-12-08");

    expect(result).toEqual({ synced: true, added: 3 });
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/dailies?until=2026-12-08&since=2026-12-06",
      { signal: undefined },
    );
  });

  it("drops rows that fail schema validation and keeps valid ones", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            day: 1,
            date: "2026-12-08",
            mode: "classic",
            pokemonId: MOCK_IDS[0],
          },
          {
            day: 1,
            date: "2026-12-08",
            mode: "whosthatpokemon",
            pokemonId: -1,
          },
          {
            day: 2,
            date: "not-a-date",
            mode: "classic",
            pokemonId: MOCK_IDS[1],
          },
          { day: 3, date: "2026-12-09", mode: "bogus", pokemonId: MOCK_IDS[2] },
          {
            day: 1.5,
            date: "2026-12-10",
            mode: "classic",
            pokemonId: MOCK_IDS[3],
          },
        ]),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", mockFetch);

    const result = await syncDailies("2026-12-08");

    expect(result).toEqual({ synced: true, added: 1 });
    expect(await db.dailies.count()).toBe(1);
  });

  it("forwards the abort signal and rejects without writing when aborted", async () => {
    const controller = new AbortController();
    controller.abort();

    const mockFetch = vi.fn((_url: string, init?: RequestInit) =>
      init?.signal?.aborted
        ? Promise.reject(new DOMException("Aborted", "AbortError"))
        : Promise.resolve(new Response("[]", { status: 200 })),
    );
    vi.stubGlobal("fetch", mockFetch);

    await expect(
      syncDailies("2026-12-08", controller.signal),
    ).rejects.toThrow();
    expect(mockFetch).toHaveBeenCalledWith("/api/dailies?until=2026-12-08", {
      signal: controller.signal,
    });
    expect(await db.dailies.count()).toBe(0);
  });

  it("returns null from fetchDailyForMode when no puzzle is cached", async () => {
    expect(await fetchDailyForMode("classic", "2026-12-08")).toBeNull();
  });

  it("initializes progress on first guess, tracks attempts, and prevents post-game-over writes", async () => {
    await db.dailies.put({
      day: 2,
      date: "2026-12-08",
      mode: "classic",
      pokemonId: MOCK_IDS[0],
    });

    expect(await db.progress.count()).toBe(0);
    expect(
      (await fetchDailyForMode("classic", "2026-12-08"))?.progress,
    ).toBeUndefined();

    const firstResult = await recordDailyGuess({
      mode: "classic",
      date: "2026-12-08",
      guessedId: MOCK_IDS[1],
      currentDate: "2026-12-08",
    });
    expect(firstResult).toMatchObject({
      recorded: true,
      completedNow: false,
    });

    expect(
      (await fetchDailyForMode("classic", "2026-12-08"))?.progress,
    ).toMatchObject({
      day: 2,
      date: "2026-12-08",
      mode: "classic",
      guessedIds: [MOCK_IDS[1]],
      attempts: DEFAULT_ATTEMPTS - 1,
      state: GameStatus.ACTIVE,
      countsTowardDailyStats: true,
    });

    // Duplicate guess is ignored
    const duplicateResult = await recordDailyGuess({
      mode: "classic",
      date: "2026-12-08",
      guessedId: MOCK_IDS[1],
      currentDate: "2026-12-08",
    });
    expect(duplicateResult).toEqual({ recorded: false, completedNow: false });
    expect(
      (await fetchDailyForMode("classic", "2026-12-08"))?.progress?.guessedIds,
    ).toEqual([MOCK_IDS[1]]);

    // Winning guess keeps attempts from decrementing further and marks WON
    const winResult = await recordDailyGuess({
      mode: "classic",
      date: "2026-12-08",
      guessedId: MOCK_IDS[0],
      currentDate: "2026-12-08",
    });
    expect(winResult).toMatchObject({
      recorded: true,
      completedNow: true,
    });

    const afterWin = (await fetchDailyForMode("classic", "2026-12-08"))
      ?.progress;
    expect(afterWin).toMatchObject({
      guessedIds: [MOCK_IDS[1], MOCK_IDS[0]],
      attempts: DEFAULT_ATTEMPTS - 1,
      state: GameStatus.WON,
    });
    expect(afterWin?.completedAt).toEqual(expect.any(String));

    // Subsequent guesses after WON are ignored
    const postWinResult = await recordDailyGuess({
      mode: "classic",
      date: "2026-12-08",
      guessedId: MOCK_IDS[2],
      currentDate: "2026-12-08",
    });
    expect(postWinResult).toEqual({ recorded: false, completedNow: false });
    expect(
      await db.progress
        .where("[date+mode]")
        .equals(["2026-12-08", "classic"])
        .first(),
    ).toEqual(afterWin);
  });

  it("marks state as LOST after max wrong guesses", async () => {
    await db.dailies.put({
      day: 3,
      date: "2026-12-08",
      mode: "whosthatpokemon",
      pokemonId: MOCK_IDS[0],
    });

    for (let i = 1; i <= DEFAULT_ATTEMPTS; i++) {
      await recordDailyGuess({
        mode: "whosthatpokemon",
        date: "2026-12-08",
        guessedId: MOCK_IDS[i],
        currentDate: "2026-12-08",
      });
    }

    expect(
      (await fetchDailyForMode("whosthatpokemon", "2026-12-08"))?.progress,
    ).toMatchObject({
      attempts: 0,
      state: GameStatus.LOST,
      completedAt: expect.any(String),
    });
  });

  it("isolates archive progress from today's progress and flags countsTowardDailyStats as false", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-08", mode: "classic", pokemonId: MOCK_IDS[1] },
    ]);

    await recordDailyGuess({
      mode: "classic",
      date: "2026-12-08",
      guessedId: MOCK_IDS[1],
      currentDate: "2026-12-08",
    });

    await recordDailyGuess({
      mode: "classic",
      date: "2026-12-07",
      guessedId: MOCK_IDS[2],
      currentDate: "2026-12-08",
    });

    const todayData = await fetchDailyForMode("classic", "2026-12-08");
    const archiveData = await fetchDailyForMode("classic", "2026-12-07");

    expect(todayData?.puzzle.day).toBe(2);
    expect(todayData?.progress).toMatchObject({
      guessedIds: [MOCK_IDS[1]],
      state: GameStatus.WON,
      countsTowardDailyStats: true,
    });

    expect(archiveData?.puzzle.day).toBe(1);
    expect(archiveData?.progress).toMatchObject({
      guessedIds: [MOCK_IDS[2]],
      state: GameStatus.ACTIVE,
      countsTowardDailyStats: false,
    });
  });

  it("fetchDailyByDay returns the archive puzzle with its progress, or null when uncached", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-08", mode: "classic", pokemonId: MOCK_IDS[1] },
    ]);
    await recordDailyGuess({
      mode: "classic",
      date: "2026-12-07",
      guessedId: MOCK_IDS[2],
      currentDate: "2026-12-08",
    });

    const archive = await fetchDailyByDay("classic", 1);
    expect(archive?.puzzle).toEqual({
      day: 1,
      date: "2026-12-07",
      mode: "classic",
      pokemonId: MOCK_IDS[0],
    });
    expect(archive?.progress?.guessedIds).toEqual([MOCK_IDS[2]]);

    const today = await fetchDailyByDay("classic", 2);
    expect(today?.puzzle.pokemonId).toBe(MOCK_IDS[1]);
    expect(today?.progress).toBeUndefined();

    expect(await fetchDailyByDay("classic", 999)).toBeNull();
    expect(await fetchDailyByDay("whosthatpokemon", 1)).toBeNull();
  });

  it("fetchDailyByDay and fetchDailyForMode return prevDay and nextPuzzle per mode", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-12-06", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 3, date: "2026-12-08", mode: "classic", pokemonId: MOCK_IDS[2] },
      {
        day: 1,
        date: "2026-12-06",
        mode: "whosthatpokemon",
        pokemonId: MOCK_IDS[3],
      },
    ]);

    const first = await fetchDailyByDay("classic", 1);
    expect(first?.prevDay).toBeNull();
    expect(first?.nextPuzzle).toEqual({ day: 2, date: "2026-12-07" });

    const middle = await fetchDailyByDay("classic", 2);
    expect(middle?.prevDay).toBe(1);
    expect(middle?.nextPuzzle).toEqual({ day: 3, date: "2026-12-08" });

    const latest = await fetchDailyForMode("classic", "2026-12-08");
    expect(latest?.prevDay).toBe(2);
    expect(latest?.nextPuzzle).toBeNull();

    const wtpOnly = await fetchDailyByDay("whosthatpokemon", 1);
    expect(wtpOnly?.prevDay).toBeNull();
    expect(wtpOnly?.nextPuzzle).toBeNull();
  });

  it("fetchArchiveForMode excludes today and other modes, and marks WON/LOST as completed", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: "2026-12-05", mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: "2026-12-06", mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 3, date: "2026-12-07", mode: "classic", pokemonId: MOCK_IDS[2] },
      { day: 4, date: "2026-12-08", mode: "classic", pokemonId: MOCK_IDS[3] },
      {
        day: 1,
        date: "2026-12-05",
        mode: "whosthatpokemon",
        pokemonId: MOCK_IDS[4],
      },
    ]);

    // Day 1: WON
    await recordDailyGuess({
      mode: "classic",
      date: "2026-12-05",
      guessedId: MOCK_IDS[0],
      currentDate: "2026-12-08",
    });

    // Day 2: LOST
    for (let i = 0; i < DEFAULT_ATTEMPTS; i++) {
      await recordDailyGuess({
        mode: "classic",
        date: "2026-12-06",
        guessedId: MOCK_IDS[(i + 2) % MOCK_IDS.length],
        currentDate: "2026-12-08",
      });
    }

    // Day 3: ACTIVE (in progress, not completed)
    await recordDailyGuess({
      mode: "classic",
      date: "2026-12-07",
      guessedId: MOCK_IDS[0],
      currentDate: "2026-12-08",
    });

    // Other mode WON on same day 1 should not bleed across modes
    await recordDailyGuess({
      mode: "whosthatpokemon",
      date: "2026-12-05",
      guessedId: MOCK_IDS[4],
      currentDate: "2026-12-08",
    });

    const classicArchive = await fetchArchiveForMode("classic", "2026-12-08");
    expect(classicArchive).toEqual([
      {
        day: 1,
        date: "2026-12-05",
        mode: "classic",
        pokemonId: MOCK_IDS[0],
        completed: true,
      },
      {
        day: 2,
        date: "2026-12-06",
        mode: "classic",
        pokemonId: MOCK_IDS[1],
        completed: true,
      },
      {
        day: 3,
        date: "2026-12-07",
        mode: "classic",
        pokemonId: MOCK_IDS[2],
        completed: false,
      },
    ]);

    const wtpArchive = await fetchArchiveForMode(
      "whosthatpokemon",
      "2026-12-08",
    );
    expect(wtpArchive).toEqual([
      {
        day: 1,
        date: "2026-12-05",
        mode: "whosthatpokemon",
        pokemonId: MOCK_IDS[4],
        completed: true,
      },
    ]);
  });

  it("submitDailyStats submits once, stamps submittedAt in Dexie, and skips duplicate calls", async () => {
    await db.dailies.put({
      day: 4,
      date: "2026-12-08",
      mode: "classic",
      pokemonId: MOCK_IDS[0],
    });

    const { entry } = await recordDailyGuess({
      mode: "classic",
      date: "2026-12-08",
      guessedId: MOCK_IDS[0],
      currentDate: "2026-12-08",
    });
    expect(entry).toBeDefined();

    const serverSummary = {
      day: 4,
      mode: "classic",
      plays: 1,
      wins: 1,
      losses: 0,
      winRate: 100,
      averageGuesses: 1,
      guesses: { "1": 1, "2": 0, "3": 0, "4": 0, "5": 0, "6": 0, x: 0 },
    };

    const mockFetch = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify(serverSummary), { status: 200 }),
      );
    vi.stubGlobal("fetch", mockFetch);

    const result = await submitDailyStats(entry!);
    expect(result).toEqual(serverSummary);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith("/api/daily-stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        day: 4,
        mode: "classic",
        won: true,
        guesses: 1,
      }),
    });

    const updatedProgress = await db.progress.get([4, "classic"]);
    expect(updatedProgress?.submittedAt).toEqual(expect.any(String));

    // Calling again with the stamped entry is a no-op
    const secondResult = await submitDailyStats(updatedProgress!);
    expect(secondResult).toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});

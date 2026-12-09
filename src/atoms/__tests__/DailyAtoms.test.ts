import "fake-indexeddb/auto";
import { createStore } from "jotai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pokemonIds } from "@/constants/pokedex";
import { db } from "@/db/db.model";
import { recordDailyGuess } from "@/db/dailyService";
import {
  classicDailyAtom,
  classicDayAtom,
  whosthatpokemonDailyAtom,
} from "../DailyAtoms";

const MOCK_IDS = pokemonIds.slice(0, 4);
const TODAY = "2026-12-08";
const YESTERDAY = "2026-12-07";

describe("DailyAtoms", () => {
  beforeEach(async () => {
    // Fake only Date so getLocalDateString() returns TODAY; IndexedDB timers stay real.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 8, 12));
    await db.dailies.clear();
    await db.progress.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("is undefined (loading) before anything subscribes", () => {
    const store = createStore();
    expect(store.get(classicDailyAtom)).toBeUndefined();
  });

  it("reads today's puzzle once mounted and updates live after a guess", async () => {
    await db.dailies.put({
      day: 2,
      date: TODAY,
      mode: "classic",
      pokemonId: MOCK_IDS[0],
    });

    const store = createStore();
    const unsub = store.sub(classicDailyAtom, () => {});

    await vi.waitFor(() => {
      expect(store.get(classicDailyAtom)?.puzzle.pokemonId).toBe(MOCK_IDS[0]);
    });
    expect(store.get(classicDailyAtom)?.progress).toBeUndefined();

    // Write to Dexie only; the atom should pick it up via liveQuery without any `set`.
    await recordDailyGuess({
      mode: "classic",
      date: TODAY,
      guessedId: MOCK_IDS[1],
      currentDate: TODAY,
    });

    await vi.waitFor(() => {
      expect(store.get(classicDailyAtom)?.progress?.guessedIds).toEqual([
        MOCK_IDS[1],
      ]);
    });

    unsub();
  });

  it("resolves to null when today's puzzle isn't cached", async () => {
    const store = createStore();
    const unsub = store.sub(classicDailyAtom, () => {});

    await vi.waitFor(() => {
      expect(store.get(classicDailyAtom)).toBeNull();
    });

    unsub();
  });

  it("prefers the mode's day atom over today's date, per mode", async () => {
    await db.dailies.bulkPut([
      { day: 1, date: YESTERDAY, mode: "classic", pokemonId: MOCK_IDS[0] },
      { day: 2, date: TODAY, mode: "classic", pokemonId: MOCK_IDS[1] },
      { day: 2, date: TODAY, mode: "whosthatpokemon", pokemonId: MOCK_IDS[2] },
    ]);

    const store = createStore();
    const unsubClassic = store.sub(classicDailyAtom, () => {});
    const unsubWtp = store.sub(whosthatpokemonDailyAtom, () => {});

    store.set(classicDayAtom, 1);

    await vi.waitFor(() => {
      expect(store.get(classicDailyAtom)?.puzzle.day).toBe(1);
      expect(store.get(whosthatpokemonDailyAtom)?.puzzle.day).toBe(2);
    });

    store.set(classicDayAtom, null);

    await vi.waitFor(() => {
      expect(store.get(classicDailyAtom)?.puzzle.day).toBe(2);
    });

    unsubClassic();
    unsubWtp();
  });

  it("resolves to null for a day that isn't cached", async () => {
    await db.dailies.put({
      day: 2,
      date: TODAY,
      mode: "classic",
      pokemonId: MOCK_IDS[0],
    });

    const store = createStore();
    const unsub = store.sub(classicDailyAtom, () => {});
    store.set(classicDayAtom, 999);

    await vi.waitFor(() => {
      expect(store.get(classicDailyAtom)).toBeNull();
    });

    unsub();
  });
});

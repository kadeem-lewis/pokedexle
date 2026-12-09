import { atom } from "jotai";
import { atomWithObservable } from "jotai/utils";
import { liveQuery } from "dexie";
import type { DailyMode } from "@/app/generated/prisma/enums";
import { fetchDailyByDay, fetchDailyForMode } from "@/db/dailyService";
import { getLocalDateString } from "@/helpers/Date";

// Local "yyyy-MM-dd". null until mounted in the browser, so the server never touches IndexedDB.
export const todayAtom = atom<string | null>(null);
todayAtom.onMount = (setToday) => setToday(getLocalDateString());
todayAtom.debugLabel = "todayAtom";

// null = today's puzzle; a number = archive puzzle (e.g. /classic/51). Set by archive routes later.
export const classicDayAtom = atom<number | null>(null);
classicDayAtom.debugLabel = "classicDayAtom";

export const whosthatpokemonDayAtom = atom<number | null>(null);
whosthatpokemonDayAtom.debugLabel = "whosthatpokemonDayAtom";

/** `null` = no puzzle cached for that day/date; otherwise the puzzle and its saved progress (if any). */
export type DailyResult = Awaited<ReturnType<typeof fetchDailyForMode>>;

// Never emits, so the atom stays at `initialValue` (undefined = loading) until the date is known.
// Used on the server and on the first client render, and never touches IndexedDB.
const noDate = {
  subscribe() {
    return { unsubscribe() {} };
  },
};

/**
 * Live view of one mode's daily puzzle from Dexie.
 * `undefined` = loading, `null` = unavailable, otherwise `{ puzzle, progress }`.
 * Re-subscribes automatically when the mode's day atom or `todayAtom` changes,
 * and re-emits whenever the underlying Dexie rows change (e.g. after a guess).
 */
const createDailyAtom = (mode: DailyMode, dayAtom: typeof classicDayAtom) =>
  atomWithObservable<DailyResult | undefined>(
    (get) => {
      // Archive puzzle: look up by day (primary key).
      const day = get(dayAtom);
      if (day !== null) return liveQuery(() => fetchDailyByDay(mode, day));

      // Otherwise today's puzzle by date; skip Dexie until the date is known.
      const date = get(todayAtom);
      if (date === null) return noDate;
      return liveQuery(() => fetchDailyForMode(mode, date));
    },
    { initialValue: undefined },
  );

export const classicDailyAtom = createDailyAtom("classic", classicDayAtom);
classicDailyAtom.debugLabel = "classicDailyAtom";

export const whosthatpokemonDailyAtom = createDailyAtom(
  "whosthatpokemon",
  whosthatpokemonDayAtom,
);
whosthatpokemonDailyAtom.debugLabel = "whosthatpokemonDailyAtom";

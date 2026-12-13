import { atom } from "jotai";
import { atomWithObservable, atomWithStorage } from "jotai/utils";
import { liveQuery } from "dexie";
import { DailyMode } from "@/app/generated/prisma/enums";
import { GameStatus, type ProgressEntry } from "@/db/db.model";
import { fetchModeStats } from "@/db/dailyService";
import { getLocalDateString } from "@/helpers/Date";
import { isDailyMode } from "@/hooks/useGameMode";
import {
  applyDailyCompletionToStreak,
  createDefaultStreakState,
  validateStreakState,
  type ModeStats,
  type StreakState,
} from "@/lib/playerStats";
import { todayAtom } from "./DailyAtoms";

export const GLOBAL_STREAK_STORAGE_KEY = "global_streak";
export const DEFAULT_STATS_MODE: DailyMode = DailyMode.classic;

/**
 * Validate a raw mode query string, falling back to the default daily mode.
 */
export function parseStatsMode(value: string | null): DailyMode {
  return isDailyMode(value) ? value : DEFAULT_STATS_MODE;
}

export const globalStreakAtom = atomWithStorage<StreakState>(
  GLOBAL_STREAK_STORAGE_KEY,
  createDefaultStreakState(),
  undefined,
  {
    getOnInit: true,
  },
);
globalStreakAtom.debugLabel = "globalStreakAtom";

/**
 * Validate the persisted global streak against `currentDate` (`yyyy-MM-dd`).
 * Consumes freezes for missed days or breaks the streak when freezes run out.
 */
export const validateStreakAtom = atom(
  null,
  (get, set, currentDate: string = getLocalDateString()) => {
    const current = get(globalStreakAtom);
    const { nextState, changed } = validateStreakState(current, currentDate);
    if (changed) {
      set(globalStreakAtom, nextState);
    }
  },
);
validateStreakAtom.debugLabel = "validateStreakAtom";

/**
 * Update the persisted global streak when a live daily puzzle completes today.
 * Archive completions (`!entry.countsTowardDailyStats`) and past-date entries are ignored.
 */
export const recordStreakCompletionAtom = atom(
  null,
  (
    get,
    set,
    entry: ProgressEntry,
    currentDate: string = getLocalDateString(),
  ) => {
    if (
      entry.state === GameStatus.ACTIVE ||
      !entry.countsTowardDailyStats ||
      entry.date !== currentDate
    ) {
      return;
    }

    const current = get(globalStreakAtom);
    const nextState = applyDailyCompletionToStreak(current, currentDate);
    if (nextState !== current) {
      set(globalStreakAtom, nextState);
    }
  },
);
recordStreakCompletionAtom.debugLabel = "recordStreakCompletionAtom";

const noClientDb = {
  subscribe() {
    return { unsubscribe() {} };
  },
};

const createModeStatsAtom = (mode: DailyMode) =>
  atomWithObservable<ModeStats | undefined>(
    (get) => {
      const today = get(todayAtom);
      if (today === null) return noClientDb;

      return liveQuery(() => fetchModeStats(mode));
    },
    { initialValue: undefined },
  );

/**
 * Live views of per-mode personal stats (excluding archive plays) from Dexie `db.progress`.
 * `undefined` = loading / not yet mounted on client.
 */
export const modeStatsAtomsByMode: Record<
  DailyMode,
  ReturnType<typeof createModeStatsAtom>
> = {
  classic: createModeStatsAtom(DailyMode.classic),
  whosthatpokemon: createModeStatsAtom(DailyMode.whosthatpokemon),
};
modeStatsAtomsByMode.classic.debugLabel = "classicModeStatsAtom";
modeStatsAtomsByMode.whosthatpokemon.debugLabel =
  "whosthatpokemonModeStatsAtom";

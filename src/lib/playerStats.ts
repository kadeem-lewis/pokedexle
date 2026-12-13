import { DEFAULT_ATTEMPTS } from "@/constants";
import type { ProgressEntry } from "@/db/db.model";
import { getDatesBetweenExclusive, isValidDateString } from "@/helpers/Date";
import { createEmptyGuesses, type GuessesDistribution } from "@/lib/dailyStats";

export const MAX_STREAK_FREEZES = 2;
export const FREEZE_AWARD_INTERVAL_DAYS = 7;

export type StreakState = {
  currentStreak: number;
  maxStreak: number;
  streakFreezes: number;
  frozenDates: string[];
  lastPlayedDate: string | null;
  lastValidatedDate: string | null;
  hasEarnedFirstFreeze: boolean;
  daysSinceLastFreeze: number;
};

export type ModeStats = {
  plays: number;
  wins: number;
  losses: number;
  winRate: number;
  averageGuesses: number | null;
  guesses: GuessesDistribution;
};

/**
 * Create a clean initial global streak state.
 */
export function createDefaultStreakState(): StreakState {
  return {
    currentStreak: 0,
    maxStreak: 0,
    streakFreezes: 0,
    frozenDates: [],
    lastPlayedDate: null,
    lastValidatedDate: null,
    hasEarnedFirstFreeze: false,
    daysSinceLastFreeze: 0,
  };
}

/**
 * Derive per-mode player statistics (wins, losses, win rate, average guesses, and guess distribution)
 * from completed live daily `ProgressEntry` records (`countsTowardDailyStats === true`).
 * Archive entries are excluded.
 */
export function computeModeStats(
  entries: readonly ProgressEntry[],
  maxAttempts: number = DEFAULT_ATTEMPTS,
): ModeStats {
  const guesses = createEmptyGuesses(maxAttempts);
  let wins = 0;
  let losses = 0;
  let weightedGuessSum = 0;

  for (const entry of entries) {
    if (!entry.countsTowardDailyStats) continue;

    if (entry.state === "won") {
      wins += 1;
      const count = entry.guessedIds.length;
      if (count >= 1) {
        const key = String(count);
        guesses[key] = (guesses[key] ?? 0) + 1;
        weightedGuessSum += count;
      }
    } else if (entry.state === "lost") {
      losses += 1;
      guesses.x = (guesses.x ?? 0) + 1;
    }
  }

  const plays = wins + losses;
  const winRate = plays > 0 ? (wins / plays) * 100 : 0;
  const averageGuesses = wins > 0 ? weightedGuessSum / wins : null;

  return {
    plays,
    wins,
    losses,
    winRate,
    averageGuesses,
    guesses,
  };
}

/**
 * Validate global streak state on a visit for `today` (`yyyy-MM-dd`).
 * Evaluates missed calendar days strictly between `lastPlayedDate` and `today`,
 * consuming available streak freezes (and recording skipped `yyyy-MM-dd` dates in `frozenDates`)
 * or breaking `currentStreak` to `0` when freezes are exhausted.
 */
export function validateStreakState(
  state: StreakState,
  today: string,
): { nextState: StreakState; changed: boolean } {
  if (!isValidDateString(today)) {
    return { nextState: state, changed: false };
  }

  if (state.lastValidatedDate === today) {
    return { nextState: state, changed: false };
  }

  // Nothing to freeze or break if the user has never played or has no active streak.
  if (state.lastPlayedDate === null || state.currentStreak === 0) {
    return {
      nextState: { ...state, lastValidatedDate: today },
      changed: true,
    };
  }

  // Do not mutate streak if the local clock moved behind lastPlayedDate or matches it.
  if (today <= state.lastPlayedDate) {
    return { nextState: state, changed: false };
  }

  const missedDates = getDatesBetweenExclusive(state.lastPlayedDate, today);
  const frozenSet = new Set(state.frozenDates);
  const nextFrozenDates = [...state.frozenDates];
  let nextStreakFreezes = state.streakFreezes;
  let nextCurrentStreak = state.currentStreak;

  for (const missedDate of missedDates) {
    if (frozenSet.has(missedDate)) continue;

    if (nextStreakFreezes > 0) {
      nextStreakFreezes -= 1;
      nextFrozenDates.push(missedDate);
      frozenSet.add(missedDate);
    } else {
      nextCurrentStreak = 0;
      break;
    }
  }

  return {
    nextState: {
      ...state,
      currentStreak: nextCurrentStreak,
      streakFreezes: nextStreakFreezes,
      frozenDates: nextFrozenDates,
      lastValidatedDate: today,
    },
    changed: true,
  };
}

/**
 * Update global streak state when a live daily puzzle is completed on `completedDate` (`yyyy-MM-dd`).
 * Validates missed days first, increments `currentStreak` at most once per calendar day,
 * awards 1 freeze on the very first completion on the site, and awards subsequent freezes every 7 active days
 * played since the previous freeze was earned (capped at `MAX_STREAK_FREEZES`).
 */
export function applyDailyCompletionToStreak(
  state: StreakState,
  completedDate: string,
): StreakState {
  if (!isValidDateString(completedDate)) {
    return state;
  }

  const { nextState: validated } = validateStreakState(state, completedDate);

  // At most one streak increment / active-day credit per calendar day across all modes.
  if (
    validated.lastPlayedDate !== null &&
    completedDate <= validated.lastPlayedDate
  ) {
    return validated;
  }

  const nextCurrentStreak = validated.currentStreak + 1;
  const nextMaxStreak = Math.max(validated.maxStreak, nextCurrentStreak);

  let nextStreakFreezes = validated.streakFreezes;
  let nextHasEarnedFirstFreeze = validated.hasEarnedFirstFreeze;
  let nextDaysSinceLastFreeze = validated.daysSinceLastFreeze;

  if (!nextHasEarnedFirstFreeze) {
    nextHasEarnedFirstFreeze = true;
    nextStreakFreezes = Math.min(MAX_STREAK_FREEZES, nextStreakFreezes + 1);
    nextDaysSinceLastFreeze = 0;
  } else {
    const activeDays = nextDaysSinceLastFreeze + 1;
    if (activeDays >= FREEZE_AWARD_INTERVAL_DAYS) {
      nextStreakFreezes = Math.min(MAX_STREAK_FREEZES, nextStreakFreezes + 1);
      nextDaysSinceLastFreeze = 0;
    } else {
      nextDaysSinceLastFreeze = activeDays;
    }
  }

  return {
    ...validated,
    currentStreak: nextCurrentStreak,
    maxStreak: nextMaxStreak,
    streakFreezes: nextStreakFreezes,
    hasEarnedFirstFreeze: nextHasEarnedFirstFreeze,
    daysSinceLastFreeze: nextDaysSinceLastFreeze,
    lastPlayedDate: completedDate,
    lastValidatedDate: completedDate,
  };
}

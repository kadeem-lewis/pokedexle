import { z } from "zod";
import { DailyMode } from "@/app/generated/prisma/enums";
import { DEFAULT_ATTEMPTS } from "@/constants";

export type GuessesDistribution = Record<string, number>;

export type DailyStatsSummary = {
  day: number;
  mode: DailyMode;
  plays: number;
  wins: number;
  losses: number;
  winRate: number;
  averageGuesses: number | null;
  guesses: GuessesDistribution;
};

export type OrderedGuessEntry = {
  key: string;
  label: string;
  count: number;
  isLoss: boolean;
};

const POSITIVE_INT_KEY_REGEX = /^[1-9]\d*$/;

export const dailyStatsQuerySchema = z.object({
  mode: z.enum(DailyMode),
  day: z.coerce.number().int().positive(),
});

export const dailyStatsSubmitSchema = z
  .object({
    day: z.number().int().positive(),
    mode: z.enum(DailyMode),
    won: z.boolean(),
    guesses: z.number().int().min(1).max(DEFAULT_ATTEMPTS).nullable(),
  })
  .refine(
    (data) => (data.won ? data.guesses !== null : data.guesses === null),
    {
      message:
        "Winning submissions require guesses in range; losses require null",
    },
  );

export const dailyStatsSummarySchema: z.ZodType<DailyStatsSummary> = z.object({
  day: z.number().int().positive(),
  mode: z.enum(DailyMode),
  plays: z.number().int().nonnegative(),
  wins: z.number().int().nonnegative(),
  losses: z.number().int().nonnegative(),
  winRate: z.number().min(0).max(100),
  averageGuesses: z.number().positive().nullable(),
  guesses: z.record(z.string(), z.number().int().nonnegative()),
});

/**
 * Create a zeroed guess-distribution map keyed by `"1"`..`maxAttempts` and `"x"` (losses).
 */
export function createEmptyGuesses(
  maxAttempts: number = DEFAULT_ATTEMPTS,
): GuessesDistribution {
  const distribution: GuessesDistribution = {};
  for (let i = 1; i <= maxAttempts; i++) {
    distribution[String(i)] = 0;
  }
  distribution.x = 0;
  return distribution;
}

/**
 * Normalize raw `DailyStats.guesses` JSON into a safe `{ "1": n, ..., "x": n }` object,
 * ensuring keys `"1"`..`maxAttempts` and `"x"` always exist while preserving higher numeric keys.
 */
export function normalizeGuesses(
  raw: unknown,
  maxAttempts: number = DEFAULT_ATTEMPTS,
): GuessesDistribution {
  const normalized = createEmptyGuesses(maxAttempts);

  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return normalized;
  }

  for (const [key, value] of Object.entries(raw)) {
    const isValidKey = key === "x" || POSITIVE_INT_KEY_REGEX.test(key);
    if (
      isValidKey &&
      typeof value === "number" &&
      Number.isInteger(value) &&
      value >= 0
    ) {
      normalized[key] = value;
    }
  }

  return normalized;
}

/**
 * Compute community summary metrics from a persisted `DailyStats` row (or `null` when unplayed).
 */
export function formatDailyStats(
  day: number,
  mode: DailyMode,
  row: { plays: number; wins: number; guesses: unknown } | null,
  maxAttempts: number = DEFAULT_ATTEMPTS,
): DailyStatsSummary {
  const guesses = normalizeGuesses(row?.guesses, maxAttempts);

  let guessWins = 0;
  let weightedGuessSum = 0;

  for (const [key, count] of Object.entries(guesses)) {
    if (POSITIVE_INT_KEY_REGEX.test(key)) {
      guessWins += count;
      weightedGuessSum += Number(key) * count;
    }
  }

  const wins = row?.wins ?? guessWins;
  const plays = row?.plays ?? wins + (guesses.x ?? 0);
  const losses = Math.max(0, plays - wins);
  const winRate = plays > 0 ? (wins / plays) * 100 : 0;
  const averageGuesses = wins > 0 ? weightedGuessSum / wins : null;

  return {
    day,
    mode,
    plays,
    wins,
    losses,
    winRate,
    averageGuesses,
    guesses,
  };
}

/**
 * Return guess distribution entries ordered numerically (`"1".."N"`) followed by `"x"` (`"X"`).
 */
export function getOrderedGuessEntries(
  guesses: GuessesDistribution,
): OrderedGuessEntry[] {
  const numericEntries = Object.entries(guesses)
    .filter(([key]) => POSITIVE_INT_KEY_REGEX.test(key))
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([key, count]) => ({
      key,
      label: key,
      count,
      isLoss: false,
    }));

  return [
    ...numericEntries,
    {
      key: "x",
      label: "X",
      count: guesses.x ?? 0,
      isLoss: true,
    },
  ];
}

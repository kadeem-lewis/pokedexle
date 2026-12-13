import Dexie from "dexie";
import { z } from "zod";
import { DailyMode } from "@/app/generated/prisma/enums";
import { DEFAULT_ATTEMPTS } from "@/constants";
import { pokemonMap } from "@/constants/pokedex";
import { getLocalDateString } from "@/helpers/Date";
import {
  dailyStatsSummarySchema,
  type DailyStatsSummary,
} from "@/lib/dailyStats";
import { computeModeStats, type ModeStats } from "@/lib/playerStats";
import {
  db,
  GameStatus,
  type DailyEntry,
  type PersistedGameStatus,
  type ProgressEntry,
} from "./db.model";

export const DAILY_MODES: readonly DailyMode[] = Object.values(DailyMode);

export type SyncDailiesResult = {
  synced: boolean;
  added: number;
};

const dailyEntrySchema = z.object({
  day: z.number().int(),
  date: z.iso.date(),
  mode: z.enum(DailyMode),
  pokemonId: z
    .number()
    .int()
    .refine((id) => pokemonMap.has(id)),
});

/**
 * Sync missing daily puzzles up to `currentDate` into Dexie's `dailies` table.
 * Skips the network request completely when every daily mode is already cached up to `currentDate`.
 */
export async function syncDailies(
  currentDate: string = getLocalDateString(),
  signal?: AbortSignal,
): Promise<SyncDailiesResult> {
  if (typeof indexedDB === "undefined") {
    return { synced: false, added: 0 };
  }

  const latestByMode = await Promise.all(
    DAILY_MODES.map((mode) =>
      db.dailies
        .where("[mode+date]")
        .between([mode, Dexie.minKey], [mode, Dexie.maxKey])
        .last(),
    ),
  );

  const isFullySynced = latestByMode.every(
    (entry) => entry !== undefined && entry.date >= currentDate,
  );
  if (isFullySynced) {
    return { synced: false, added: 0 };
  }

  // Use the earliest per-mode latest date so any mode lagging behind still backfills cleanly.
  const since = latestByMode.every(
    (entry): entry is DailyEntry => entry !== undefined,
  )
    ? latestByMode.map((entry) => entry.date).sort()[0]
    : undefined;

  const searchParams = new URLSearchParams({ until: currentDate });
  if (since) {
    searchParams.set("since", since);
  }

  const response = await fetch(`/api/dailies?${searchParams.toString()}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch dailies (${response.status})`);
  }

  const rawRows: unknown = await response.json();
  const rows: DailyEntry[] = Array.isArray(rawRows)
    ? rawRows.flatMap((row) => {
        const parsed = dailyEntrySchema.safeParse(row);
        return parsed.success ? [parsed.data] : [];
      })
    : [];

  if (rows.length > 0) {
    await db.dailies.bulkPut(rows);
  }

  return { synced: true, added: rows.length };
}

export type DailyPuzzleResult = {
  puzzle: DailyEntry;
  progress: ProgressEntry | undefined;
  prevDay: number | null;
  nextPuzzle: { day: number; date: string } | null;
};

async function hydrateDailyResult(
  mode: DailyMode,
  puzzle: DailyEntry | undefined,
): Promise<DailyPuzzleResult | null> {
  if (!puzzle) return null;

  const [progress, prevPuzzle, nextPuzzle] = await Promise.all([
    db.progress.get([puzzle.day, mode]),
    db.dailies
      .where("[mode+date]")
      .between([mode, Dexie.minKey], [mode, puzzle.date], true, false)
      .last(),
    db.dailies
      .where("[mode+date]")
      .between([mode, puzzle.date], [mode, Dexie.maxKey], false, true)
      .first(),
  ]);

  return {
    puzzle,
    progress,
    prevDay: prevPuzzle?.day ?? null,
    nextPuzzle: nextPuzzle
      ? { day: nextPuzzle.day, date: nextPuzzle.date }
      : null,
  };
}

/**
 * Load a daily puzzle, its saved progress (if any), and adjacent cached days for `(mode, date)`.
 * Returns `null` when no puzzle is cached for that date.
 */
export async function fetchDailyForMode(
  mode: DailyMode,
  date: string,
): Promise<DailyPuzzleResult | null> {
  return db.transaction("r", db.dailies, db.progress, async () => {
    const puzzle = await db.dailies
      .where("[date+mode]")
      .equals([date, mode])
      .first();
    return hydrateDailyResult(mode, puzzle);
  });
}

/**
 * Load an archive puzzle, its saved progress (if any), and adjacent cached days by `(mode, day)`.
 * Returns `null` when that day isn't cached (including future days, since sync stops at today).
 */
export async function fetchDailyByDay(
  mode: DailyMode,
  day: number,
): Promise<DailyPuzzleResult | null> {
  return db.transaction("r", db.dailies, db.progress, async () => {
    const puzzle = await db.dailies.get([day, mode]);
    return hydrateDailyResult(mode, puzzle);
  });
}

export type ArchiveEntry = DailyEntry & {
  completed: boolean;
};

/**
 * Load all cached archive daily puzzles for `mode` strictly before `beforeDate` (excludes today),
 * with `completed` derived from `db.progress` in the same read transaction.
 */
export async function fetchArchiveForMode(
  mode: DailyMode,
  beforeDate: string = getLocalDateString(),
): Promise<ArchiveEntry[]> {
  return db.transaction("r", db.dailies, db.progress, async () => {
    const [puzzles, progressRows] = await Promise.all([
      db.dailies
        .where("[mode+date]")
        .between([mode, Dexie.minKey], [mode, beforeDate], true, false)
        .toArray(),
      db.progress.where("mode").equals(mode).toArray(),
    ]);

    const completedDays = new Set(
      progressRows
        .filter(
          (entry) =>
            entry.state === GameStatus.WON || entry.state === GameStatus.LOST,
        )
        .map((entry) => entry.day),
    );

    return puzzles.map((puzzle) => ({
      ...puzzle,
      completed: completedDays.has(puzzle.day),
    }));
  });
}

/**
 * Load all progress entries for `mode` and compute personal wins, losses, win rate,
 * average guesses, and guess distribution (excluding archive plays).
 */
export async function fetchModeStats(mode: DailyMode): Promise<ModeStats> {
  const entries = await db.progress.where("mode").equals(mode).toArray();
  return computeModeStats(entries);
}

/**
 * Derive game status from remaining attempts, guesses, and solution.
 */
export function evaluateDailyStatus(
  guessedIds: readonly number[],
  solutionId: number,
  maxAttempts: number = DEFAULT_ATTEMPTS,
): PersistedGameStatus {
  if (guessedIds.includes(solutionId)) {
    return GameStatus.WON;
  }
  if (guessedIds.length >= maxAttempts) {
    return GameStatus.LOST;
  }
  return GameStatus.ACTIVE;
}

export type RecordDailyGuessResult = {
  recorded: boolean;
  completedNow: boolean;
  entry?: ProgressEntry;
};

/**
 * Record a guess for a daily puzzle, initializing its `progress` entry on the first guess.
 * No-ops when the puzzle is missing, the game is already over, or the guess is a duplicate.
 */
export async function recordDailyGuess({
  mode,
  date,
  guessedId,
  currentDate = getLocalDateString(),
}: {
  mode: DailyMode;
  date: string;
  guessedId: number;
  currentDate?: string;
}): Promise<RecordDailyGuessResult> {
  return db.transaction("rw", db.dailies, db.progress, async () => {
    const [puzzle, existing] = await Promise.all([
      db.dailies.where("[date+mode]").equals([date, mode]).first(),
      db.progress.where("[date+mode]").equals([date, mode]).first(),
    ]);

    if (!puzzle) return { recorded: false, completedNow: false };
    if (
      existing &&
      (existing.state === GameStatus.WON ||
        existing.state === GameStatus.LOST ||
        existing.guessedIds.includes(guessedId))
    ) {
      return { recorded: false, completedNow: false };
    }

    const base: ProgressEntry = existing ?? {
      day: puzzle.day,
      date: puzzle.date,
      mode,
      guessedIds: [],
      attempts: DEFAULT_ATTEMPTS,
      state: GameStatus.ACTIVE,
      countsTowardDailyStats: puzzle.date === currentDate,
    };

    const isWrongGuess = guessedId !== puzzle.pokemonId;
    const nextGuessedIds = [...base.guessedIds, guessedId];
    const nextAttempts = isWrongGuess
      ? Math.max(0, base.attempts - 1)
      : base.attempts;
    const nextState = evaluateDailyStatus(nextGuessedIds, puzzle.pokemonId);
    const completedNow = nextState !== GameStatus.ACTIVE;

    const entry: ProgressEntry = {
      ...base,
      guessedIds: nextGuessedIds,
      attempts: nextAttempts,
      state: nextState,
      ...(completedNow ? { completedAt: new Date().toISOString() } : {}),
    };

    await db.progress.put(entry);
    return { recorded: true, completedNow, entry };
  });
}

/**
 * Stamp `submittedAt` on a completed daily progress entry so it is never submitted twice.
 */
export async function markDailyProgressSubmitted(
  day: number,
  mode: DailyMode,
  submittedAt: string = new Date().toISOString(),
): Promise<void> {
  return db.transaction("rw", db.progress, async () => {
    const existing = await db.progress.get([day, mode]);
    if (!existing || existing.submittedAt) return;
    await db.progress.put({ ...existing, submittedAt });
  });
}

/**
 * Fetch aggregated community stats for `(mode, day)` from the server.
 */
export async function fetchDailyStats(
  mode: DailyMode,
  day: number,
  signal?: AbortSignal,
): Promise<DailyStatsSummary> {
  const params = new URLSearchParams({ mode, day: String(day) });
  const response = await fetch(`/api/daily-stats?${params.toString()}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch daily stats (${response.status})`);
  }
  const raw: unknown = await response.json();
  return dailyStatsSummarySchema.parse(raw);
}

/**
 * Submit a completed daily or archive game result once and stamp `submittedAt` in Dexie.
 * Returns updated community stats from the server, or `null` if skipped.
 */
export async function submitDailyStats(
  entry: ProgressEntry,
): Promise<DailyStatsSummary | null> {
  if (entry.state === GameStatus.ACTIVE || entry.submittedAt) {
    return null;
  }

  const won = entry.state === GameStatus.WON;
  const guesses = won ? entry.guessedIds.length : null;

  const response = await fetch("/api/daily-stats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      day: entry.day,
      mode: entry.mode,
      won,
      guesses,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to submit daily stats (${response.status})`);
  }

  const raw: unknown = await response.json();
  const summary = dailyStatsSummarySchema.parse(raw);
  await markDailyProgressSubmitted(entry.day, entry.mode);
  return summary;
}

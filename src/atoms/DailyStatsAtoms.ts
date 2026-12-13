import { atom } from "jotai";
import type { DailyMode } from "@/app/generated/prisma/enums";
import { GameStatus, type ProgressEntry } from "@/db/db.model";
import { fetchDailyStats, submitDailyStats } from "@/db/dailyService";
import type { DailyStatsSummary } from "@/lib/dailyStats";

export function getDailyStatsKey(mode: DailyMode, day: number): string {
  return `${mode}:${day}`;
}

export const dailyStatsMapAtom = atom<
  Record<string, DailyStatsSummary | undefined>
>({});
dailyStatsMapAtom.debugLabel = "dailyStatsMapAtom";

export const dailyStatsLoadingAtom = atom<Record<string, boolean>>({});
dailyStatsLoadingAtom.debugLabel = "dailyStatsLoadingAtom";

export const dailyStatsErrorAtom = atom<
  Record<string, string | null | undefined>
>({});
dailyStatsErrorAtom.debugLabel = "dailyStatsErrorAtom";

/**
 * Fetch community stats for `(mode, day)` from `/api/daily-stats`.
 */
export const fetchDailyStatsAtom = atom(
  null,
  async (
    _get,
    set,
    mode: DailyMode,
    day: number,
    signal?: AbortSignal,
  ): Promise<DailyStatsSummary | null> => {
    const key = getDailyStatsKey(mode, day);
    set(dailyStatsLoadingAtom, (prev) => ({ ...prev, [key]: true }));
    set(dailyStatsErrorAtom, (prev) => ({ ...prev, [key]: null }));

    try {
      const summary = await fetchDailyStats(mode, day, signal);
      set(dailyStatsMapAtom, (prev) => ({
        ...prev,
        [key]: summary,
      }));
      return summary;
    } catch (error) {
      if (!signal?.aborted) {
        const message =
          error instanceof Error ? error.message : "Failed to load stats";
        set(dailyStatsErrorAtom, (prev) => ({ ...prev, [key]: message }));
      }
      return null;
    } finally {
      if (!signal?.aborted) {
        set(dailyStatsLoadingAtom, (prev) => ({ ...prev, [key]: false }));
      }
    }
  },
);
fetchDailyStatsAtom.debugLabel = "fetchDailyStatsAtom";

/**
 * Submit a completed puzzle result once and update `dailyStatsMapAtom` directly
 * from the server response.
 */
export const submitDailyStatsAtom = atom(
  null,
  async (
    _get,
    set,
    entry: ProgressEntry,
  ): Promise<DailyStatsSummary | null> => {
    if (entry.state === GameStatus.ACTIVE || entry.submittedAt) {
      return null;
    }

    try {
      const summary = await submitDailyStats(entry);
      if (summary) {
        const key = getDailyStatsKey(entry.mode, entry.day);
        set(dailyStatsMapAtom, (prev) => ({
          ...prev,
          [key]: summary,
        }));
      }
      return summary;
    } catch (error) {
      console.error("Failed to submit daily stats", error);
      return null;
    }
  },
);
submitDailyStatsAtom.debugLabel = "submitDailyStatsAtom";

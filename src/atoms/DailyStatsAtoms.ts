import { atom } from "jotai";
import type { DailyMode } from "@/generated/prisma/enums";
import { GameStatus, type ProgressEntry } from "@/db/db.model";
import { submitDailyStats } from "@/db/dailyService";
import type { DailyStatsSummary } from "@/lib/dailyStats";

export function getDailyStatsKey(mode: DailyMode, day: number): string {
  return `${mode}:${day}`;
}

export const dailyStatsMapAtom = atom<Record<string, DailyStatsSummary | undefined>>({});
dailyStatsMapAtom.debugLabel = "dailyStatsMapAtom";

export const dailyStatsLoadingAtom = atom<Record<string, boolean>>({});
dailyStatsLoadingAtom.debugLabel = "dailyStatsLoadingAtom";

export const dailyStatsErrorAtom = atom<Record<string, string | null | undefined>>({});
dailyStatsErrorAtom.debugLabel = "dailyStatsErrorAtom";

/**
 * Submit a completed puzzle result once and update `dailyStatsMapAtom` directly
 * from the server response.
 */
export const submitDailyStatsAtom = atom(
  null,
  async (_get, set, entry: ProgressEntry): Promise<DailyStatsSummary | null> => {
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

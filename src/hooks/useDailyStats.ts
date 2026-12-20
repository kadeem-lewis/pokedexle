import { useAtomValue } from "jotai";
import type { DailyMode } from "@/generated/prisma/enums";
import {
  dailyStatsLoadingAtom,
  dailyStatsMapAtom,
  getDailyStatsKey,
} from "@/atoms/DailyStatsAtoms";
import { dailyAtomsByMode } from "@/atoms/GameAtoms";

/**
 * Subscribe to community stats for the active daily puzzle of `mode`,
 * fetching from `/api/daily-stats` when the puzzle's stats are not yet cached.
 */
export function useDailyStats(mode: DailyMode) {
  const daily = useAtomValue(dailyAtomsByMode[mode]);
  const day = daily?.puzzle.day;
  const key = day !== undefined ? getDailyStatsKey(mode, day) : "";
  const stats = useAtomValue(dailyStatsMapAtom)[key];
  const isLoading = useAtomValue(dailyStatsLoadingAtom)[key] ?? false;

  return {
    daily,
    day,
    stats,
    isLoading,
  };
}

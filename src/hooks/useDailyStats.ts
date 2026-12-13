import { useEffect } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import type { DailyMode } from "@/app/generated/prisma/enums";
import {
  dailyStatsLoadingAtom,
  dailyStatsMapAtom,
  fetchDailyStatsAtom,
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
  const fetchStats = useSetAtom(fetchDailyStatsAtom);

  useEffect(() => {
    if (day === undefined || stats !== undefined) return;
    const controller = new AbortController();
    void fetchStats(mode, day, controller.signal);
    return () => controller.abort();
  }, [mode, day, stats, fetchStats]);

  return {
    daily,
    day,
    stats,
    isLoading,
  };
}

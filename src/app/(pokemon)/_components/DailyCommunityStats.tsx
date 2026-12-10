"use client";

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
import { Skeleton } from "@/components/ui/Skeleton";
import { isDailyMode, useGameMode } from "@/hooks/useGameMode";

function DailyCommunityStatsContent({ mode }: { mode: DailyMode }) {
  const daily = useAtomValue(dailyAtomsByMode[mode]);
  const day = daily?.puzzle.day;
  const key = day !== undefined ? getDailyStatsKey(mode, day) : "";
  const stats = useAtomValue(dailyStatsMapAtom)[key];
  const isLoading = useAtomValue(dailyStatsLoadingAtom)[key] ?? false;
  const fetchStats = useSetAtom(fetchDailyStatsAtom);

  useEffect(() => {
    if (day === undefined) return;
    const controller = new AbortController();
    void fetchStats(mode, day, controller.signal);
    return () => controller.abort();
  }, [mode, day, fetchStats]);

  if (day === undefined) return null;

  if (!stats && isLoading) {
    return (
      <Skeleton
        className="mt-2 h-8 w-full rounded-lg"
        aria-label="Loading community stats"
      />
    );
  }

  if (!stats) return null;

  return (
    <div
      className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-border bg-panel px-3 py-1.5 text-sm"
      aria-label="Community daily stats"
    >
      <span>
        <span className="font-semibold">{stats.wins}</span>
        {" / "}
        <span>{stats.plays}</span>
        {" solved"}
      </span>
      <span className="text-muted-foreground">
        Avg guesses:{" "}
        <span className="font-semibold text-foreground">
          {stats.averageGuesses !== null
            ? stats.averageGuesses.toFixed(1)
            : "—"}
        </span>
      </span>
    </div>
  );
}

export default function DailyCommunityStats() {
  const { mode } = useGameMode();
  if (!isDailyMode(mode)) return null;

  return <DailyCommunityStatsContent mode={mode} />;
}

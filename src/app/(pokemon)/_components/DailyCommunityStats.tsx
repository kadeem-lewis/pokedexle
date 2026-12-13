"use client";

import type { DailyMode } from "@/app/generated/prisma/enums";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDailyStats } from "@/hooks/useDailyStats";
import { isDailyMode, useGameMode } from "@/hooks/useGameMode";
import { Separator } from "@/components/ui/Separator";

function DailyCommunityStatsContent({ mode }: { mode: DailyMode }) {
  const { day, stats, isLoading } = useDailyStats(mode);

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
      className="mt-2 flex items-center justify-center gap-2 text-sm"
      aria-label="Community daily stats"
    >
      <p>
        <span className="font-semibold text-primary">{stats.wins}</span>
        &nbsp;of&nbsp;
        <span className="font-semibold text-primary">{stats.plays}</span>{" "}
        trainers solved
      </p>
      <Separator orientation="vertical" />
      <p>
        <span className="font-semibold text-foreground">
          {stats.averageGuesses !== null
            ? stats.averageGuesses.toFixed(1)
            : "—"}
        </span>
        &nbsp;average attempts
      </p>
    </div>
  );
}

export default function DailyCommunityStats() {
  const { mode } = useGameMode();
  if (!isDailyMode(mode)) return null;

  return <DailyCommunityStatsContent mode={mode} />;
}

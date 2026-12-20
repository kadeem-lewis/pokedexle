import { useQuery } from "@tanstack/react-query";
import type { DailyMode } from "@/generated/prisma/enums";
import { Skeleton } from "@/components/ui/Skeleton";
import { Separator } from "@/components/ui/Separator";
import { dailyQueryOptions } from "@/helpers/dailyStats.functions";

export default function DailyCommunityStats({ day, mode }: { day: number; mode: DailyMode }) {
  const { data: stats, isPending } = useQuery(dailyQueryOptions({ mode, day }));

  if (!stats && isPending) {
    return <Skeleton className="mt-2 h-8 w-full rounded-lg" aria-label="Loading community stats" />;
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
        <span className="font-semibold text-primary">{stats.plays}</span> trainers solved
      </p>
      <Separator orientation="vertical" />
      <p>
        <span className="font-semibold text-foreground">
          {stats.averageGuesses !== null ? stats.averageGuesses.toFixed(1) : "—"}
        </span>
        &nbsp;average attempts
      </p>
    </div>
  );
}

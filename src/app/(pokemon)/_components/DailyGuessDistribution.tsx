"use client";

import { useAtomValue } from "jotai";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyMode } from "@/app/generated/prisma/enums";
import { guessedItemsAtom } from "@/atoms/GameAtoms";
import { Skeleton } from "@/components/ui/Skeleton";
import { useDailyStats } from "@/hooks/useDailyStats";
import { isDailyMode, useGameMode } from "@/hooks/useGameMode";
import { useGameState } from "@/hooks/useGameState";
import { getOrderedGuessEntries } from "@/lib/dailyStats";

function DailyGuessDistributionChart({ mode }: { mode: DailyMode }) {
  const { daily, stats, isLoading } = useDailyStats(mode);
  const { hasWon, isGameOver } = useGameState();
  const guessedItems = useAtomValue(guessedItemsAtom)[mode];

  if (!daily || !isGameOver) return null;

  if (!stats && isLoading) {
    return (
      <Skeleton
        className="my-4 h-72 w-full max-w-sm rounded-lg"
        aria-label="Loading community guess distribution"
      />
    );
  }

  if (!stats) return null;

  const data = getOrderedGuessEntries(stats.guesses);
  const playerKey = hasWon ? String(guessedItems.length) : "x";

  return (
    <section
      aria-label="Community guess distribution"
      className="my-4 w-full max-w-sm rounded-lg border border-border bg-panel p-3 text-sm"
    >
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-semibold">Guess Distribution</h3>
        <span className="text-xs text-muted-foreground">
          {stats.plays} {stats.plays === 1 ? "player" : "players"}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={data.length * 36}>
        <BarChart data={data} layout="vertical">
          <XAxis type="number" hide />
          <YAxis dataKey="label" type="category" width={24} />
          <Bar
            dataKey="count"
            label={{ fill: "white", fontWeight: "bold" }}
            minPointSize={18}
          >
            {data.map((entry) => (
              <Cell
                key={entry.key}
                fill={
                  entry.key === playerKey
                    ? entry.isLoss
                      ? "#dc2626"
                      : "#16a34a"
                    : "#8884d8"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}

export default function DailyGuessDistribution() {
  const { mode } = useGameMode();
  if (!isDailyMode(mode)) return null;

  return <DailyGuessDistributionChart mode={mode} />;
}

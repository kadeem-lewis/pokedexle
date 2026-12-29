"use client";

import { useAtomValue } from "jotai";
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis } from "recharts";
import type { DailyMode } from "@/generated/prisma/enums";
import { guessedItemsAtom } from "@/atoms/GameAtoms";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGameState } from "@/hooks/useGameState";
import { getOrderedGuessEntries, type DailyStatsSummary } from "@/lib/dailyStats";
import { useQuery } from "@tanstack/react-query";
import { dailyQueryOptions } from "@/utils/dailyStats.functions";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/Card";

function DailyGuessDistributionChart({
  stats,
  mode,
}: {
  stats: DailyStatsSummary;
  mode: DailyMode;
}) {
  const { hasWon } = useGameState();
  const guessedItems = useAtomValue(guessedItemsAtom)[mode];

  const data = getOrderedGuessEntries(stats.guesses);
  const playerKey = hasWon ? String(guessedItems.length) : "x";

  return (
    <Card aria-label="Community guess distribution" className="my-4 w-full bg-panel">
      <CardHeader>
        <CardTitle>
          <h3 className="font-semibold">Guess Distribution</h3>
          <span className="text-xs text-muted-foreground">
            {stats.plays} {stats.plays === 1 ? "player" : "players"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={data.length * 36}>
          <BarChart data={data} layout="vertical">
            <XAxis type="number" hide />
            <YAxis dataKey="label" type="category" width={24} />
            <Bar dataKey="count" label={{ fill: "white", fontWeight: "bold" }} minPointSize={18}>
              {data.map((entry) => (
                <Cell
                  key={entry.key}
                  fill={
                    entry.key === playerKey ? (entry.isLoss ? "#dc2626" : "#16a34a") : "#8884d8"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default function DailyGuessDistribution({ day, mode }: { day: number; mode: DailyMode }) {
  const { data: stats, isPending } = useQuery(dailyQueryOptions({ mode, day }));

  if (!stats && isPending) {
    return (
      <Skeleton
        className="my-4 h-72 w-full max-w-sm rounded-lg"
        aria-label="Loading community guess distribution"
      />
    );
  }

  if (!stats) return null;

  return <DailyGuessDistributionChart stats={stats} mode={mode} />;
}

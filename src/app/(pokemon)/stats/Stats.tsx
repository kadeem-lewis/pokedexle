"use client";

import { useEffect } from "react";
import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAtom, useAtomValue } from "jotai";
import { FlameIcon, SnowflakeIcon, TrophyIcon } from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { todayAtom } from "@/atoms/DailyAtoms";
import {
  globalStreakAtom,
  modeStatsAtom,
  parseStatsMode,
  statsModeAtom,
} from "@/atoms/StatsAtoms";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { DAILY_MODES } from "@/db/dailyService";
import { DAILY_MODE_LABELS, isDailyMode } from "@/hooks/useGameMode";
import { getOrderedGuessEntries } from "@/lib/dailyStats";
import {
  FREEZE_AWARD_INTERVAL_DAYS,
  MAX_STREAK_FREEZES,
} from "@/lib/playerStats";

export default function StatsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [mode, setMode] = useAtom(statsModeAtom);
  const today = useAtomValue(todayAtom);
  const streak = useAtomValue(globalStreakAtom);
  const modeStats = useAtomValue(modeStatsAtom);

  const urlMode = parseStatsMode(searchParams.get("mode"));

  useEffect(() => {
    setMode(urlMode);
  }, [urlMode, setMode]);

  const handleModeChange = (nextValue: unknown) => {
    if (typeof nextValue !== "string" || !isDailyMode(nextValue)) return;
    setMode(nextValue);

    const params = new URLSearchParams(searchParams.toString());
    params.set("mode", nextValue);
    router.replace(`${pathname}?${params.toString()}` as Route, {
      scroll: false,
    });
  };

  if (today === null || modeStats === undefined) {
    return (
      <section className="my-4 flex flex-col gap-4">
        <h2 className="font-pokemon-ds text-3xl tracking-wide uppercase">
          Stats
        </h2>
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </section>
    );
  }

  const guessEntries = getOrderedGuessEntries(modeStats.guesses);
  const daysUntilNextFreeze =
    FREEZE_AWARD_INTERVAL_DAYS - streak.daysSinceLastFreeze;
  const winRateLabel =
    modeStats.plays === 0 ? "0%" : `${modeStats.winRate.toFixed(1)}%`;

  return (
    <section className="my-4 flex flex-col gap-4">
      <h2 className="font-pokemon-ds text-3xl tracking-wide uppercase">
        Stats
      </h2>

      <section
        aria-label="Global streak"
        className="rounded-lg border border-border bg-panel p-4 text-base"
      >
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="flex flex-col items-center gap-1">
            <FlameIcon className="size-5 text-orange-500" aria-hidden="true" />
            <div className="text-2xl font-bold">{streak.currentStreak}</div>
            <div className="text-xs text-muted-foreground">Current Streak</div>
          </div>

          <div className="flex flex-col items-center gap-1">
            <TrophyIcon className="size-5 text-yellow-500" aria-hidden="true" />
            <div className="text-2xl font-bold">{streak.maxStreak}</div>
            <div className="text-xs text-muted-foreground">Max Streak</div>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: MAX_STREAK_FREEZES }, (_, index) => (
                <SnowflakeIcon
                  key={index}
                  className={
                    index < streak.streakFreezes
                      ? "size-5 text-sky-500"
                      : "size-5 text-muted-foreground/30"
                  }
                />
              ))}
            </div>
            <div className="text-2xl font-bold">
              {streak.streakFreezes} / {MAX_STREAK_FREEZES}
            </div>
            <div className="text-xs text-muted-foreground">Streak Freezes</div>
          </div>
        </div>

        <p className="mt-3 text-center text-xs text-muted-foreground">
          {!streak.hasEarnedFirstFreeze
            ? "Complete your first daily puzzle to earn a streak freeze."
            : streak.streakFreezes >= MAX_STREAK_FREEZES
              ? "Streak freezes full (max 2)."
              : `Next streak freeze in ${daysUntilNextFreeze} active ${daysUntilNextFreeze === 1 ? "day" : "days"}.`}
        </p>

        {streak.frozenDates.length > 0 && (
          <div className="mt-3 border-t border-border pt-3">
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">
              Frozen Days ({streak.frozenDates.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {streak.frozenDates.map((date) => (
                <span
                  key={date}
                  className="rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-xs font-medium text-sky-600 dark:text-sky-400"
                >
                  {date}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      <Tabs value={mode} onValueChange={handleModeChange}>
        <TabsList>
          {DAILY_MODES.map((dailyMode) => (
            <TabsTrigger key={dailyMode} value={dailyMode}>
              {DAILY_MODE_LABELS[dailyMode]}
            </TabsTrigger>
          ))}
        </TabsList>

        {DAILY_MODES.map((dailyMode) => (
          <TabsContent key={dailyMode} value={dailyMode} className="space-y-4">
            <div className="grid grid-cols-4 gap-2 rounded-lg border border-border bg-panel p-3 text-center">
              <div>
                <div className="text-2xl font-bold">{modeStats.plays}</div>
                <div className="text-xs text-muted-foreground">Played</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{modeStats.wins}</div>
                <div className="text-xs text-muted-foreground">Won</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{modeStats.losses}</div>
                <div className="text-xs text-muted-foreground">Lost</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{winRateLabel}</div>
                <div className="text-xs text-muted-foreground">Win %</div>
              </div>
            </div>

            <section
              aria-label={`${DAILY_MODE_LABELS[dailyMode]} guess distribution`}
              className="rounded-lg border border-border bg-panel p-3 text-sm"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold">Guess Distribution</h3>
                {modeStats.averageGuesses !== null && (
                  <span className="text-xs text-muted-foreground">
                    Avg guesses: {modeStats.averageGuesses.toFixed(1)}
                  </span>
                )}
              </div>

              {modeStats.plays === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No completed daily games yet.
                </p>
              ) : (
                <ResponsiveContainer
                  width="100%"
                  height={guessEntries.length * 36}
                >
                  <BarChart data={guessEntries} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="label" type="category" width={24} />
                    <Bar
                      dataKey="count"
                      label={{ fill: "white", fontWeight: "bold" }}
                      minPointSize={18}
                    >
                      {guessEntries.map((entry) => (
                        <Cell
                          key={entry.key}
                          fill={entry.isLoss ? "#dc2626" : "#16a34a"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </section>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

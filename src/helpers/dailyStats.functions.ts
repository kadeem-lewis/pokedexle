import { createServerFn } from "@tanstack/react-start";
import { getPrisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { dailyStatsQuerySchema, dailyStatsSubmitSchema } from "@/helpers/dailyStats.schema";
import type { DailyStatsQuery } from "@/helpers/dailyStats.schema";
import { createEmptyGuesses, formatDailyStats } from "@/lib/dailyStats";
import { queryOptions } from "@tanstack/react-query";

export const getTotalPlays = createServerFn({ method: "GET" }).handler(async () => {
  const prisma = getPrisma();
  try {
    const result = await prisma.dailyStats.aggregate({
      _sum: { plays: true },
    });
    return { plays: result._sum.plays ?? 0 };
  } catch (error) {
    console.error("Failed to get total plays:", error);
    return { plays: null };
  }
});

export const getDailyStats = createServerFn({ method: "GET" })
  .validator(dailyStatsQuerySchema)
  .handler(async ({ data }) => {
    const { mode, day } = data;
    const prisma = getPrisma();

    try {
      const daily = await prisma.daily.findUnique({
        where: { day_mode: { day, mode } },
        select: { day: true },
      });

      if (!daily) {
        throw new Error("Daily puzzle not found");
      }

      const stats = await prisma.dailyStats.findUnique({
        where: { day_mode: { day, mode } },
      });

      return formatDailyStats(day, mode, stats);
    } catch (error) {
      throw new Error("Failed to fetch daily stats", { cause: error });
    }
  });

export const dailyQueryOptions = (query: DailyStatsQuery) =>
  queryOptions({
    queryKey: ["dailyStats", query],
    queryFn: () => getDailyStats({ data: query }),
  });

export function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

export const submitDailyStats = createServerFn({ method: "POST" })
  .validator(dailyStatsSubmitSchema)
  .handler(async ({ data }) => {
    const { day, mode, won, guesses } = data;
    const prisma = getPrisma();

    try {
      const daily = await prisma.daily.findUnique({
        where: { day_mode: { day, mode } },
        select: { day: true },
      });

      if (!daily) {
        throw new Error("Daily puzzle not found");
      }

      const now = new Date().toISOString();

      const existing = await prisma.dailyStats.findUnique({
        where: { day_mode: { day, mode } },
        select: { day: true },
      });

      if (!existing) {
        try {
          await prisma.dailyStats.create({
            data: {
              day,
              mode,
              plays: 0,
              wins: 0,
              guesses: createEmptyGuesses() as Prisma.InputJsonValue,
              updatedAt: now,
            },
          });
        } catch (error) {
          if (!isUniqueConstraintError(error)) {
            throw error;
          }
        }
      }

      const bucketKey = won ? String(guesses) : "x";
      const jsonPath = `$."${bucketKey}"`;
      const winIncrement = won ? 1 : 0;

      // Atomic increment keeps plays, wins, and guesses JSON in sync across concurrent completions.
      await prisma.$executeRaw`
            UPDATE "DailyStats"
            SET
              "plays" = "plays" + 1,
              "wins" = "wins" + ${winIncrement},
              "guesses" = json_set(
                "guesses",
                ${jsonPath},
                COALESCE(CAST(json_extract("guesses", ${jsonPath}) AS INTEGER), 0) + 1
              ),
              "updatedAt" = ${now}
            WHERE "day" = ${day} AND "mode" = ${mode}
          `;

      const updated = await prisma.dailyStats.findUniqueOrThrow({
        where: { day_mode: { day, mode } },
      });

      return formatDailyStats(day, mode, updated);
    } catch (error) {
      throw new Error("Failed to record daily stats", { cause: error });
    }
  });

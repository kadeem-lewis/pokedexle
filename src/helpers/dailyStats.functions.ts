import { createServerFn } from "@tanstack/react-start";
import { getPrisma } from "@/lib/prisma";
import { dailyStatsQuerySchema, type DailyStatsQuery } from "@/helpers/dailyStats.schema";
import { formatDailyStats } from "@/lib/dailyStats";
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

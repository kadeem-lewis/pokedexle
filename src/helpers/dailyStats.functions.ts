import { createServerFn } from "@tanstack/react-start";
import { getPrisma } from "@/lib/prisma";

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

import { createFileRoute } from "@tanstack/react-router";
import { getPrisma } from "@/lib/prisma";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function GET(): Promise<Response> {
  const prisma = getPrisma();

  try {
    const result = await prisma.dailyStats.aggregate({
      _sum: { plays: true },
    });

    return Response.json(
      { plays: result._sum.plays ?? 0 },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("Failed to fetch total plays:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export const Route = createFileRoute("/api/daily-stats/total")({
  server: {
    handlers: {
      GET: () => GET(),
    },
  },
});

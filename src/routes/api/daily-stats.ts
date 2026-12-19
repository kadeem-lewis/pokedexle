import { createFileRoute } from "@tanstack/react-router";
import type { Prisma } from "@/generated/prisma/client";
import {
  createEmptyGuesses,
  dailyStatsQuerySchema,
  dailyStatsSubmitSchema,
  formatDailyStats,
} from "@/lib/dailyStats";
import { getPrisma } from "@/lib/prisma";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const parsed = dailyStatsQuerySchema.safeParse(
    Object.fromEntries(searchParams),
  );

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid or missing mode/day query parameter" },
      { status: 400 },
    );
  }

  const { mode, day } = parsed.data;
  const prisma = getPrisma();

  try {
    const daily = await prisma.daily.findUnique({
      where: { day_mode: { day, mode } },
      select: { day: true },
    });

    if (!daily) {
      return Response.json(
        { error: "Daily puzzle not found" },
        { status: 404 },
      );
    }

    const stats = await prisma.dailyStats.findUnique({
      where: { day_mode: { day, mode } },
    });

    return Response.json(formatDailyStats(day, mode, stats), {
      status: 200,
      headers: NO_STORE_HEADERS,
    });
  } catch (error) {
    console.error("Failed to fetch daily stats:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = dailyStatsSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid daily stats payload" },
      { status: 400 },
    );
  }

  const { day, mode, won, guesses } = parsed.data;
  const prisma = getPrisma();

  try {
    const daily = await prisma.daily.findUnique({
      where: { day_mode: { day, mode } },
      select: { day: true },
    });

    if (!daily) {
      return Response.json(
        { error: "Daily puzzle not found" },
        { status: 404 },
      );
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

    return Response.json(formatDailyStats(day, mode, updated), {
      status: 200,
      headers: NO_STORE_HEADERS,
    });
  } catch (error) {
    console.error("Failed to record daily stats:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export const Route = createFileRoute("/api/daily-stats")({
  server: {
    handlers: {
      GET: ({ request }) => GET(request),
      POST: ({ request }) => POST(request),
    },
  },
});

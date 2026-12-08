import { NextRequest, NextResponse } from "next/server";
import { Prisma, type Daily } from "@/app/generated/prisma/client";
import { pokedex } from "@/constants/pokedex";
import {
  getUtcTodayDateString,
  getUtcTomorrowDateString,
} from "@/helpers/Date";
import { isAuthorizedCronRequest } from "@/lib/cronAuth";
import { getPrisma } from "@/lib/prisma";
import { DAILY_MODES, prepareNextFromQueue, syncQueue } from "@/lib/queue";

export async function GET(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json("Unauthorized", {
      status: 401,
    });
  }

  const prisma = getPrisma();
  const targetDate = getUtcTomorrowDateString();
  const sourceIds = pokedex.map((pokemon) => pokemon.id);

  try {
    const existingDailies = await prisma.daily.findMany({
      where: { date: targetDate },
    });

    const existingModes = new Set(existingDailies.map((entry) => entry.mode));
    const missingModes = DAILY_MODES.filter(
      (mode) => !existingModes.has(mode),
    );

    if (missingModes.length === 0) {
      return NextResponse.json(
        { ok: true, dailies: existingDailies },
        {
          status: 200,
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        },
      );
    }

    const lastDayResults = await prisma.daily.groupBy({
      by: ["mode"],
      _max: { day: true },
    });

    const lastDayMap = new Map(
      lastDayResults
        .filter((row) => row._max.day !== null)
        .map((row) => [row.mode, row._max.day as number]),
    );

    const created: Daily[] = [];
    const updatedAt = getUtcTodayDateString();

    for (const mode of missingModes) {
      const syncedQueue = await syncQueue(prisma, mode, sourceIds);
      const { pokemonId, updatedQueue } = prepareNextFromQueue(
        syncedQueue,
        sourceIds,
      );
      const nextDay = (lastDayMap.get(mode) ?? 0) + 1;

      try {
        // Insert Daily before committing `used = true` so a failed insert never drops a Pokémon from the queue.
        const newDaily = await prisma.daily.create({
          data: {
            date: targetDate,
            day: nextDay,
            mode,
            pokemonId,
          },
        });

        await prisma.queue.update({
          where: { mode },
          data: {
            data: updatedQueue as Prisma.InputJsonValue,
            updatedAt,
          },
        });

        created.push(newDaily);
        console.log("New daily entry added:", newDaily);
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          console.log(
            `Daily entry for ${targetDate} (${mode}) already exists; skipping.`,
          );
          continue;
        }
        throw error;
      }
    }

    return NextResponse.json(
      { ok: true, dailies: [...existingDailies, ...created] },
      {
        status: 200,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  } catch (error) {
    console.error("Failed to create daily entries:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Error adding new daily entry: ${message}` },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}

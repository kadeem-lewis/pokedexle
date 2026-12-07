import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getPrisma } from "@/lib/prisma";
import allPokemon from "@/data/pokedex.json";
import type { Daily } from "@/app/generated/prisma/client";
import { getUtcTomorrowDateString } from "@/helpers/Date";

type EnvWithCron = CloudflareEnv & {
  CRON_SECRET?: string;
};

function getCronSecret(): string | undefined {
  try {
    const { env } = getCloudflareContext();
    const secret = (env as EnvWithCron).CRON_SECRET;
    if (secret) return secret;
  } catch {
    // Outside Cloudflare request context.
  }
  return process.env.CRON_SECRET;
}

export async function GET(request: NextRequest) {
  const cronSecret = getCronSecret();
  const authHeader = request.headers.get("authorization");
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json("Unauthorized", {
      status: 401,
    });
  }

  const prisma = getPrisma();
  const targetDate = getUtcTomorrowDateString();

  try {
    try {
      const existingDaily = await prisma.daily.findUnique({
        where: { date: targetDate },
        select: { date: true, day: true },
      });
      if (existingDaily) {
        return NextResponse.json(
          { ok: true, daily: existingDaily },
          {
            status: 200,
            headers: {
              "Access-Control-Allow-Origin": "*",
            },
          },
        );
      }
    } catch (error) {
      return NextResponse.json(
        { error: `Error checking existing daily entry: ${error}` },
        { status: 500 },
      );
    }

    let usedIds: Daily[];
    try {
      usedIds = await prisma.daily.findMany();
    } catch (error) {
      return NextResponse.json(
        { error: `Error fetching data from database: ${error}` },
        { status: 500 },
      );
    }

    const unusedClassicPokemon = allPokemon.filter(
      (pokemon) => !usedIds.some((used) => used.classicId === pokemon.id),
    );
    const unusedWhosThatPokemon = allPokemon.filter(
      (pokemon) =>
        !usedIds.some((used) => used.whosThatPokemonId === pokemon.id),
    );

    // Random selection logic remains the same
    const classic =
      unusedClassicPokemon.length > 0
        ? unusedClassicPokemon[
            Math.floor(Math.random() * unusedClassicPokemon.length)
          ]
        : allPokemon[Math.floor(Math.random() * allPokemon.length)];

    const whosThatPokemon =
      unusedWhosThatPokemon.length > 0
        ? unusedWhosThatPokemon[
            Math.floor(Math.random() * unusedWhosThatPokemon.length)
          ]
        : allPokemon[Math.floor(Math.random() * allPokemon.length)];

    let lastDaily: Partial<Daily> | null;
    try {
      lastDaily = await prisma.daily.findFirst({
        orderBy: { date: "desc" },
        select: { date: true, day: true },
      });
    } catch (error) {
      return NextResponse.json(
        { error: `Error fetching first daily: ${error}` },
        { status: 500 },
      );
    }

    try {
      const newDaily = await prisma.daily.create({
        data: {
          date: targetDate,
          day: lastDaily?.day ? lastDaily.day + 1 : 1,
          classicId: classic.id,
          whosThatPokemonId: whosThatPokemon.id,
        },
      });
      console.log("New daily entry added:", newDaily);
      return NextResponse.json(
        { ok: true },
        {
          status: 200,
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        },
      );
    } catch (error) {
      return NextResponse.json(
        { error: `Error adding new daily entry: ${error}` },
        { status: 500 },
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

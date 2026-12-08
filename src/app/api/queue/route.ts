import { NextRequest, NextResponse } from "next/server";
import { pokedex } from "@/constants/pokedex";
import { getUtcTodayDateString } from "@/helpers/Date";
import { isAuthorizedCronRequest } from "@/lib/cronAuth";
import { getPrisma } from "@/lib/prisma";
import {
  DAILY_MODES,
  parseQueueData,
  summarizeQueue,
  syncQueue,
} from "@/lib/queue";

export async function GET(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json("Unauthorized", { status: 401 });
  }

  const prisma = getPrisma();
  try {
    const rows = await prisma.queue.findMany();
    const rowByMode = new Map(rows.map((row) => [row.mode, row]));

    const queues = DAILY_MODES.map((mode) => {
      const record = rowByMode.get(mode);
      if (!record) {
        return { mode, initialized: false as const };
      }
      const parsed = parseQueueData(record.data);
      return {
        initialized: true as const,
        ...summarizeQueue(mode, parsed, record.updatedAt),
      };
    });

    return NextResponse.json({ ok: true, queues }, { status: 200 });
  } catch (error) {
    console.error("Failed to inspect queues:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json("Unauthorized", { status: 401 });
  }

  const prisma = getPrisma();
  const sourceIds = pokedex.map((pokemon) => pokemon.id);
  const updatedAt = getUtcTodayDateString();

  try {
    const queues = [];
    for (const mode of DAILY_MODES) {
      const synced = await syncQueue(prisma, mode, sourceIds);
      queues.push(summarizeQueue(mode, synced, updatedAt));
    }

    return NextResponse.json({ ok: true, queues }, { status: 200 });
  } catch (error) {
    console.error("Failed to sync queues:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

import { createFileRoute } from "@tanstack/react-router";
import { pokemonIds } from "@/constants/pokedex";
import { getUtcTodayDateString } from "@/helpers/Date";
import { isAuthorizedCronRequest } from "@/lib/cronAuth";
import { getPrisma } from "@/lib/prisma";
import {
  DAILY_MODES,
  parseQueueData,
  summarizeQueue,
  syncQueue,
} from "@/lib/queue";

export async function GET(request: Request): Promise<Response> {
  if (!isAuthorizedCronRequest(request)) {
    return Response.json("Unauthorized", { status: 401 });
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

    return Response.json({ ok: true, queues }, { status: 200 });
  } catch (error) {
    console.error("Failed to inspect queues:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!isAuthorizedCronRequest(request)) {
    return Response.json("Unauthorized", { status: 401 });
  }

  const prisma = getPrisma();
  const updatedAt = getUtcTodayDateString();

  try {
    const queues = [];
    for (const mode of DAILY_MODES) {
      const synced = await syncQueue(prisma, mode, pokemonIds);
      queues.push(summarizeQueue(mode, synced, updatedAt));
    }

    return Response.json({ ok: true, queues }, { status: 200 });
  } catch (error) {
    console.error("Failed to sync queues:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export const Route = createFileRoute("/api/queue")({
  server: {
    handlers: {
      GET: ({ request }) => GET(request),
      POST: ({ request }) => POST(request),
    },
  },
});

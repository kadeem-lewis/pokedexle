import { z } from "zod";
import { DailyMode } from "@/app/generated/prisma/enums";
import type { Prisma, PrismaClient } from "@/app/generated/prisma/client";
import { getUtcTodayDateString } from "@/helpers/Date";
import { shuffle } from "./shuffle";

export const DAILY_MODES: readonly DailyMode[] = Object.values(DailyMode);

const queueItemSchema = z.object({
  id: z.number().int(),
  queuePosition: z.number().int(),
  used: z.boolean(),
  usedAt: z.string().nullable(),
});

const dailyQueueSchema = z.object({
  length: z.number().int(),
  cycleNumber: z.number().int(),
  queue: z.array(queueItemSchema),
});

export type QueueItem = z.infer<typeof queueItemSchema>;
export type DailyQueue = z.infer<typeof dailyQueueSchema>;

export type QueueSummary = {
  mode: DailyMode;
  length: number;
  cycleNumber: number;
  usedCount: number;
  remainingCount: number;
  updatedAt: string;
};

/**
 * Create a newly shuffled cycle of queue items, swapping the first element if it
 * matches `lastUsedId` so consecutive cycles never repeat back-to-back.
 */
export function createNewQueue(
  sourceIds: readonly number[],
  lastUsedId?: number,
): QueueItem[] {
  const shuffledIds = shuffle(sourceIds);

  if (
    lastUsedId !== undefined &&
    shuffledIds.length > 1 &&
    shuffledIds[0] === lastUsedId
  ) {
    const lastIndex = shuffledIds.length - 1;
    [shuffledIds[0], shuffledIds[lastIndex]] = [
      shuffledIds[lastIndex],
      shuffledIds[0],
    ];
  }

  return shuffledIds.map((id, index) => ({
    id,
    queuePosition: index,
    used: false,
    usedAt: null,
  }));
}

function reindexQueue(items: readonly QueueItem[]): QueueItem[] {
  return items.map((item, index) => ({
    ...item,
    queuePosition: index,
  }));
}

function getLastQueueItem(queue: readonly QueueItem[]): QueueItem | undefined {
  return queue.reduce<QueueItem | undefined>(
    (latest, item) =>
      !latest || item.queuePosition > latest.queuePosition ? item : latest,
    undefined,
  );
}

/**
 * Reconcile an existing queue against the current dataset: incorporates any
 * newly added Pokémon into the unused pool and reshuffles only unused entries,
 * or rolls over to the next cycle when all entries have been used.
 */
export function reconcileExistingQueue(
  existingQueue: DailyQueue,
  sourceIds: readonly number[],
): { queue: DailyQueue; changed: boolean } {
  const sourceSet = new Set(sourceIds);
  const existingIds = new Set(existingQueue.queue.map((item) => item.id));
  const newIds = sourceIds.filter((id) => !existingIds.has(id));

  const usedItems = existingQueue.queue.filter((item) => item.used);
  const rawUpcoming = existingQueue.queue.filter((item) => !item.used);
  const validUpcoming = rawUpcoming.filter((item) => sourceSet.has(item.id));
  const hasRemovedUpcoming = validUpcoming.length !== rawUpcoming.length;

  if (newIds.length > 0 || hasRemovedUpcoming) {
    const newItems: QueueItem[] = newIds.map((id) => ({
      id,
      queuePosition: -1,
      used: false,
      usedAt: null,
    }));

    const upcomingPool = [...validUpcoming, ...newItems];

    if (upcomingPool.length === 0) {
      const lastUsed = getLastQueueItem(usedItems);
      const nextCycleItems = createNewQueue(sourceIds, lastUsed?.id);
      return {
        queue: {
          length: nextCycleItems.length,
          cycleNumber: existingQueue.cycleNumber + 1,
          queue: nextCycleItems,
        },
        changed: true,
      };
    }

    const shuffledUpcoming = shuffle(upcomingPool);
    const finalQueue = reindexQueue([...usedItems, ...shuffledUpcoming]);

    return {
      queue: {
        ...existingQueue,
        length: finalQueue.length,
        queue: finalQueue,
      },
      changed: true,
    };
  }

  if (existingQueue.queue.every((item) => item.used)) {
    const lastUsed = getLastQueueItem(existingQueue.queue);
    const nextCycleItems = createNewQueue(sourceIds, lastUsed?.id);
    return {
      queue: {
        length: nextCycleItems.length,
        cycleNumber: existingQueue.cycleNumber + 1,
        queue: nextCycleItems,
      },
      changed: true,
    };
  }

  return { queue: existingQueue, changed: false };
}

/**
 * Parse a persisted `Queue.data` JSON payload into a validated `DailyQueue`.
 */
export function parseQueueData(data: Prisma.JsonValue): DailyQueue {
  return dailyQueueSchema.parse(data);
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

async function reconcileRecord(
  prisma: PrismaClient,
  mode: DailyMode,
  rawData: Prisma.JsonValue,
  sourceIds: readonly number[],
  updatedAt: string,
): Promise<DailyQueue> {
  const existingQueue = parseQueueData(rawData);
  const { queue: reconciledQueue, changed } = reconcileExistingQueue(
    existingQueue,
    sourceIds,
  );

  if (changed) {
    await prisma.queue.update({
      where: { mode },
      data: {
        data: reconciledQueue as Prisma.InputJsonValue,
        updatedAt,
      },
    });
  }

  return reconciledQueue;
}

/**
 * Ensure the database queue for `mode` is initialized, up-to-date with `sourceIds`,
 * and rolled over if completed. Persists changes when initialized or modified.
 */
export async function syncQueue(
  prisma: PrismaClient,
  mode: DailyMode,
  sourceIds: readonly number[],
): Promise<DailyQueue> {
  if (sourceIds.length === 0) {
    throw new Error("Cannot sync queue with an empty Pokémon dataset");
  }

  const existingRecord = await prisma.queue.findUnique({
    where: { mode },
  });

  const updatedAt = getUtcTodayDateString();

  if (!existingRecord) {
    const newQueueItems = createNewQueue(sourceIds);
    const initialQueue: DailyQueue = {
      length: newQueueItems.length,
      cycleNumber: 1,
      queue: newQueueItems,
    };

    try {
      await prisma.queue.create({
        data: {
          mode,
          data: initialQueue as Prisma.InputJsonValue,
          updatedAt,
        },
      });
      return initialQueue;
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }

      // Another concurrent caller initialized the row first; reconcile against it instead of overwriting.
      const concurrentRecord = await prisma.queue.findUniqueOrThrow({
        where: { mode },
      });
      return reconcileRecord(
        prisma,
        mode,
        concurrentRecord.data,
        sourceIds,
        updatedAt,
      );
    }
  }

  return reconcileRecord(
    prisma,
    mode,
    existingRecord.data,
    sourceIds,
    updatedAt,
  );
}

/**
 * Select the next unused Pokémon ID from `queueData` (starting a new cycle if
 * exhausted) and return both the ID and a cloned queue with that item marked used.
 */
export function prepareNextFromQueue(
  queueData: DailyQueue,
  sourceIds: readonly number[],
  usedAt: string = new Date().toISOString(),
): { pokemonId: number; updatedQueue: DailyQueue } {
  if (sourceIds.length === 0) {
    throw new Error("Cannot pick next Pokémon from an empty dataset");
  }

  const nextIndex = queueData.queue.findIndex((item) => !item.used);

  if (nextIndex === -1) {
    const lastUsed = getLastQueueItem(queueData.queue);
    const items = createNewQueue(sourceIds, lastUsed?.id);
    const [firstItem, ...rest] = items;
    if (!firstItem) {
      throw new Error("Created queue is empty, cannot proceed");
    }

    const updatedItems: QueueItem[] = [
      { ...firstItem, used: true, usedAt },
      ...rest,
    ];

    return {
      pokemonId: firstItem.id,
      updatedQueue: {
        length: updatedItems.length,
        cycleNumber: queueData.cycleNumber + 1,
        queue: updatedItems,
      },
    };
  }

  const clonedQueue = queueData.queue.map((item, index) =>
    index === nextIndex ? { ...item, used: true, usedAt } : item,
  );

  return {
    pokemonId: clonedQueue[nextIndex].id,
    updatedQueue: {
      ...queueData,
      queue: clonedQueue,
    },
  };
}

/**
 * Build a concise summary for a persisted `Queue` row without leaking upcoming order.
 */
export function summarizeQueue(
  mode: DailyMode,
  queueData: DailyQueue,
  updatedAt: string,
): QueueSummary {
  const usedCount = queueData.queue.filter((item) => item.used).length;
  return {
    mode,
    length: queueData.length,
    cycleNumber: queueData.cycleNumber,
    usedCount,
    remainingCount: queueData.queue.length - usedCount,
    updatedAt,
  };
}

import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  createNewQueue,
  prepareNextFromQueue,
  reconcileExistingQueue,
  summarizeQueue,
  syncQueue,
  type DailyQueue,
} from "../queue";

describe("createNewQueue", () => {
  it("contains every source ID exactly once with sequential positions", () => {
    const sourceIds = [1, 4, 7, 25, 150];
    const queue = createNewQueue(sourceIds);

    expect(queue).toHaveLength(sourceIds.length);
    expect(queue.map((item) => item.queuePosition)).toEqual([0, 1, 2, 3, 4]);
    expect([...queue.map((item) => item.id)].sort((a, b) => a - b)).toEqual(sourceIds);
    expect(queue.every((item) => !item.used && item.usedAt === null)).toBe(true);
  });

  it("never places lastUsedId first when length > 1", () => {
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
    try {
      // With Math.random() === 0, Fisher-Yates shifts index 0 to the end, so start with lastUsedId at index 1.
      const queue = createNewQueue([2, 1], 1);
      expect(queue[0]?.id).not.toBe(1);
    } finally {
      randomSpy.mockRestore();
    }
  });
});

describe("reconcileExistingQueue", () => {
  it("returns unchanged when dataset matches and unused items remain", () => {
    const existing: DailyQueue = {
      length: 3,
      cycleNumber: 1,
      queue: [
        { id: 1, queuePosition: 0, used: true, usedAt: "2026-01-01" },
        { id: 2, queuePosition: 1, used: false, usedAt: null },
        { id: 3, queuePosition: 2, used: false, usedAt: null },
      ],
    };

    const { queue, changed } = reconcileExistingQueue(existing, [1, 2, 3]);
    expect(changed).toBe(false);
    expect(queue).toEqual(existing);
  });

  it("preserves used items and reshuffles unused + newly added Pokémon", () => {
    const existing: DailyQueue = {
      length: 3,
      cycleNumber: 1,
      queue: [
        { id: 10, queuePosition: 0, used: true, usedAt: "2026-01-01" },
        { id: 20, queuePosition: 1, used: false, usedAt: null },
        { id: 30, queuePosition: 2, used: false, usedAt: null },
      ],
    };

    const { queue, changed } = reconcileExistingQueue(existing, [10, 20, 30, 40, 50]);

    expect(changed).toBe(true);
    expect(queue.cycleNumber).toBe(1);
    expect(queue.length).toBe(5);
    expect(queue.queue[0]).toEqual(existing.queue[0]);
    expect(queue.queue.map((item) => item.queuePosition)).toEqual([0, 1, 2, 3, 4]);
    expect(
      queue.queue
        .slice(1)
        .map((item) => item.id)
        .sort((a, b) => a - b),
    ).toEqual([20, 30, 40, 50]);
    expect(queue.queue.slice(1).every((item) => !item.used)).toBe(true);
  });

  it("rolls over to cycleNumber + 1 when every item is used", () => {
    const existing: DailyQueue = {
      length: 3,
      cycleNumber: 1,
      queue: [
        { id: 1, queuePosition: 0, used: true, usedAt: "2026-01-01" },
        { id: 2, queuePosition: 1, used: true, usedAt: "2026-01-02" },
        { id: 3, queuePosition: 2, used: true, usedAt: "2026-01-03" },
      ],
    };

    const { queue, changed } = reconcileExistingQueue(existing, [1, 2, 3]);
    expect(changed).toBe(true);
    expect(queue.cycleNumber).toBe(2);
    expect(queue.length).toBe(3);
    expect(queue.queue.every((item) => !item.used)).toBe(true);
    expect(queue.queue[0]?.id).not.toBe(3);
  });
});

describe("prepareNextFromQueue", () => {
  it("consumes all items across a cycle without duplicates, then rolls over", () => {
    const sourceIds = [101, 102, 103, 104];
    let currentQueue: DailyQueue = {
      length: sourceIds.length,
      cycleNumber: 1,
      queue: createNewQueue(sourceIds),
    };

    const cycle1Picked: number[] = [];
    for (let i = 0; i < sourceIds.length; i++) {
      const { pokemonId, updatedQueue } = prepareNextFromQueue(
        currentQueue,
        sourceIds,
        `2026-01-0${i + 1}T00:00:00.000Z`,
      );
      cycle1Picked.push(pokemonId);
      currentQueue = updatedQueue;
    }

    expect([...cycle1Picked].sort((a, b) => a - b)).toEqual(sourceIds);
    expect(currentQueue.cycleNumber).toBe(1);

    const lastCycle1Id = cycle1Picked[cycle1Picked.length - 1];
    const nextCycle = prepareNextFromQueue(currentQueue, sourceIds, "2026-01-05T00:00:00.000Z");

    expect(nextCycle.updatedQueue.cycleNumber).toBe(2);
    expect(nextCycle.pokemonId).not.toBe(lastCycle1Id);

    const summary = summarizeQueue("classic", nextCycle.updatedQueue, "2026-01-05");
    expect(summary).toEqual({
      mode: "classic",
      length: 4,
      cycleNumber: 2,
      usedCount: 1,
      remainingCount: 3,
      updatedAt: "2026-01-05",
    });
  });
});

describe("syncQueue", () => {
  it("creates a new queue on first initialization without calling update", async () => {
    const create = vi
      .fn<(args: unknown) => Promise<Record<string, unknown>>>()
      .mockResolvedValue({});
    const update = vi.fn<(args: unknown) => Promise<unknown>>();
    const mockPrisma = {
      queue: {
        findUnique: vi.fn<(args: unknown) => Promise<unknown>>().mockResolvedValue(null),
        create,
        update,
      },
    } as unknown as PrismaClient;

    const result = await syncQueue(mockPrisma, "classic", [1, 2, 3]);

    expect(create).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalled();
    expect(result.cycleNumber).toBe(1);
    expect(result.length).toBe(3);
  });

  it("recovers from P2002 race on initialization without overwriting used items", async () => {
    const winningQueue: DailyQueue = {
      length: 3,
      cycleNumber: 1,
      queue: [
        { id: 1, queuePosition: 0, used: true, usedAt: "2026-01-01T00:00:00Z" },
        { id: 2, queuePosition: 1, used: false, usedAt: null },
        { id: 3, queuePosition: 2, used: false, usedAt: null },
      ],
    };

    const update = vi.fn<(args: unknown) => Promise<unknown>>();
    const findUniqueOrThrow = vi
      .fn<
        (args: unknown) => Promise<{
          mode: string;
          data: DailyQueue;
          updatedAt: string;
        }>
      >()
      .mockResolvedValue({
        mode: "classic",
        data: winningQueue,
        updatedAt: "2026-01-01",
      });
    const mockPrisma = {
      queue: {
        findUnique: vi.fn<(args: unknown) => Promise<unknown>>().mockResolvedValue(null),
        create: vi.fn<(args: unknown) => Promise<unknown>>().mockRejectedValue({ code: "P2002" }),
        findUniqueOrThrow,
        update,
      },
    } as unknown as PrismaClient;

    const result = await syncQueue(mockPrisma, "classic", [1, 2, 3]);

    expect(findUniqueOrThrow).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalled();
    expect(result).toEqual(winningQueue);
  });
});

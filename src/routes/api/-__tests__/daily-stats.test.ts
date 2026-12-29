import { beforeEach, describe, expect, it, vi } from "vitest";
import { createEmptyGuesses, type DailyStatsSummary } from "@/lib/dailyStats";

type DailyStatsRow = {
  day: number;
  mode: string;
  plays: number;
  wins: number;
  guesses: Record<string, number>;
  updatedAt: string;
};

const dailyFindUnique = vi.fn<(args: unknown) => Promise<{ day: number } | null>>();
const statsFindUnique = vi.fn<(args: unknown) => Promise<DailyStatsRow | null>>();
const statsFindUniqueOrThrow = vi.fn<(args: unknown) => Promise<DailyStatsRow>>();
const statsCreate = vi.fn<(args: { data: Record<string, unknown> }) => Promise<{ day: number }>>();
const executeRaw =
  vi.fn<(strings: TemplateStringsArray, ...values: unknown[]) => Promise<number>>();
const disconnect = vi.fn<() => Promise<void>>();

vi.mock("@/lib/prisma", () => ({
  getPrisma: () => ({
    daily: { findUnique: dailyFindUnique },
    dailyStats: {
      findUnique: statsFindUnique,
      findUniqueOrThrow: statsFindUniqueOrThrow,
      create: statsCreate,
    },
    $executeRaw: executeRaw,
    $disconnect: disconnect,
  }),
}));

import { GET, POST } from "../daily-stats";

describe("/api/daily-stats", () => {
  beforeEach(() => {
    dailyFindUnique.mockReset();
    statsFindUnique.mockReset();
    statsFindUniqueOrThrow.mockReset();
    statsCreate.mockReset();
    executeRaw.mockReset();
    disconnect.mockReset();
  });

  describe("GET", () => {
    it("returns 400 when mode or day is invalid or missing", async () => {
      const missingRes = await GET(new Request("http://localhost/api/daily-stats"));
      expect(missingRes.status).toBe(400);

      const badModeRes = await GET(
        new Request("http://localhost/api/daily-stats?mode=bogus&day=1"),
      );
      expect(badModeRes.status).toBe(400);

      const badDayRes = await GET(
        new Request("http://localhost/api/daily-stats?mode=classic&day=0"),
      );
      expect(badDayRes.status).toBe(400);
      expect(dailyFindUnique).not.toHaveBeenCalled();
    });

    it("returns 404 when the puzzle does not exist", async () => {
      dailyFindUnique.mockResolvedValue(null);

      const res = await GET(new Request("http://localhost/api/daily-stats?mode=classic&day=99"));

      expect(res.status).toBe(404);
      expect(disconnect).toHaveBeenCalledTimes(1);
    });

    it("returns zeroed stats for an unplayed puzzle", async () => {
      dailyFindUnique.mockResolvedValue({ day: 5 });
      statsFindUnique.mockResolvedValue(null);

      const res = await GET(new Request("http://localhost/api/daily-stats?mode=classic&day=5"));

      expect(res.status).toBe(200);
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expect(await res.json()).toEqual({
        day: 5,
        mode: "classic",
        plays: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        averageGuesses: null,
        guesses: createEmptyGuesses(),
      });
    });

    it("returns formatted stats for a played puzzle", async () => {
      dailyFindUnique.mockResolvedValue({ day: 5 });
      statsFindUnique.mockResolvedValue({
        day: 5,
        mode: "classic",
        plays: 4,
        wins: 3,
        guesses: { "1": 0, "2": 2, "3": 1, "4": 0, "5": 0, "6": 0, x: 1 },
        updatedAt: "2026-12-10T00:00:00.000Z",
      });

      const res = await GET(new Request("http://localhost/api/daily-stats?mode=classic&day=5"));

      expect(res.status).toBe(200);
      const body = (await res.json()) as DailyStatsSummary;
      expect(body).toMatchObject({
        day: 5,
        mode: "classic",
        plays: 4,
        wins: 3,
        losses: 1,
        winRate: 75,
      });
      expect(body.averageGuesses).toBeCloseTo((2 * 2 + 3 * 1) / 3);
    });
  });

  describe("POST", () => {
    it("returns 400 for malformed JSON or invalid payload combinations", async () => {
      const badJson = await POST(
        new Request("http://localhost/api/daily-stats", {
          method: "POST",
          body: "not-json",
        }),
      );
      expect(badJson.status).toBe(400);

      const winWithoutGuesses = await POST(
        new Request("http://localhost/api/daily-stats", {
          method: "POST",
          body: JSON.stringify({
            day: 1,
            mode: "classic",
            won: true,
            guesses: null,
          }),
        }),
      );
      expect(winWithoutGuesses.status).toBe(400);

      const lossWithGuesses = await POST(
        new Request("http://localhost/api/daily-stats", {
          method: "POST",
          body: JSON.stringify({
            day: 1,
            mode: "classic",
            won: false,
            guesses: 6,
          }),
        }),
      );
      expect(lossWithGuesses.status).toBe(400);
    });

    it("returns 404 when the puzzle does not exist", async () => {
      dailyFindUnique.mockResolvedValue(null);

      const res = await POST(
        new Request("http://localhost/api/daily-stats", {
          method: "POST",
          body: JSON.stringify({
            day: 99,
            mode: "classic",
            won: true,
            guesses: 3,
          }),
        }),
      );

      expect(res.status).toBe(404);
      expect(executeRaw).not.toHaveBeenCalled();
    });

    it("creates the stats row if missing and atomically increments the winning guess key", async () => {
      dailyFindUnique.mockResolvedValue({ day: 5 });
      statsFindUnique.mockResolvedValue(null);
      statsCreate.mockResolvedValue({ day: 5 });
      executeRaw.mockResolvedValue(1);
      statsFindUniqueOrThrow.mockResolvedValue({
        day: 5,
        mode: "classic",
        plays: 1,
        wins: 1,
        guesses: { "1": 0, "2": 0, "3": 1, "4": 0, "5": 0, "6": 0, x: 0 },
        updatedAt: "2026-12-10T00:00:00.000Z",
      });

      const res = await POST(
        new Request("http://localhost/api/daily-stats", {
          method: "POST",
          body: JSON.stringify({
            day: 5,
            mode: "classic",
            won: true,
            guesses: 3,
          }),
        }),
      );

      expect(res.status).toBe(200);
      expect(statsCreate).toHaveBeenCalledWith({
        data: expect.objectContaining({
          day: 5,
          mode: "classic",
          plays: 0,
          wins: 0,
          guesses: createEmptyGuesses(),
        }),
      });
      expect(executeRaw).toHaveBeenCalledTimes(1);
      const rawValues = executeRaw.mock.calls[0].slice(1);
      expect(rawValues).toContain('$."3"');
      expect(await res.json()).toMatchObject({
        day: 5,
        plays: 1,
        wins: 1,
        losses: 0,
        averageGuesses: 3,
      });
    });

    it("recovers from concurrent row creation (P2002) and increments x on a loss", async () => {
      dailyFindUnique.mockResolvedValue({ day: 5 });
      statsFindUnique.mockResolvedValue(null);
      statsCreate.mockRejectedValue({ code: "P2002" });
      executeRaw.mockResolvedValue(1);
      statsFindUniqueOrThrow.mockResolvedValue({
        day: 5,
        mode: "whosthatpokemon",
        plays: 1,
        wins: 0,
        guesses: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0, "6": 0, x: 1 },
        updatedAt: "2026-12-10T00:00:00.000Z",
      });

      const res = await POST(
        new Request("http://localhost/api/daily-stats", {
          method: "POST",
          body: JSON.stringify({
            day: 5,
            mode: "whosthatpokemon",
            won: false,
            guesses: null,
          }),
        }),
      );

      expect(res.status).toBe(200);
      const rawValues = executeRaw.mock.calls[0].slice(1);
      expect(rawValues).toContain('$."x"');
      expect(await res.json()).toMatchObject({
        day: 5,
        mode: "whosthatpokemon",
        plays: 1,
        wins: 0,
        losses: 1,
        averageGuesses: null,
      });
    });
  });
});

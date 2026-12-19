import { beforeEach, describe, expect, it, vi } from "vitest";

const aggregate = vi.fn<
  (args: { _sum: { plays: boolean } }) => Promise<{
    _sum: { plays: number | null };
  }>
>();
const disconnect = vi.fn<() => Promise<void>>();

vi.mock("@/lib/prisma", () => ({
  getPrisma: () => ({
    dailyStats: { aggregate },
    $disconnect: disconnect,
  }),
}));

import { GET } from "../daily-stats.total";

describe("GET /api/daily-stats/total", () => {
  beforeEach(() => {
    aggregate.mockReset();
    disconnect.mockReset();
  });

  it("returns 0 when no stats rows exist", async () => {
    aggregate.mockResolvedValue({ _sum: { plays: null } });

    const res = await GET();

    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({ plays: 0 });
    expect(aggregate).toHaveBeenCalledWith({ _sum: { plays: true } });
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it("returns the summed plays across all rows", async () => {
    aggregate.mockResolvedValue({ _sum: { plays: 42 } });

    const res = await GET();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ plays: 42 });
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it("returns 500 and disconnects on database error", async () => {
    aggregate.mockRejectedValue(new Error("D1 unavailable"));

    const res = await GET();

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "D1 unavailable" });
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});

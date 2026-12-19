import { beforeEach, describe, expect, it, vi } from "vitest";

type DailyRow = {
  day: number;
  date: string;
  mode: string;
  pokemonId: number;
};

const findMany = vi.fn<(args: unknown) => Promise<DailyRow[]>>();
const disconnect = vi.fn<() => Promise<void>>();

vi.mock("@/lib/prisma", () => ({
  getPrisma: () => ({
    daily: { findMany },
    $disconnect: disconnect,
  }),
}));

import { GET } from "../dailies";

describe("GET /api/dailies", () => {
  beforeEach(() => {
    findMany.mockReset();
    disconnect.mockReset();
  });

  it("returns 400 when until is missing", async () => {
    const res = await GET(new Request("http://localhost/api/dailies"));
    expect(res.status).toBe(400);

    const legacyRes = await GET(new Request("http://localhost/api/dailies?date=2026-12-08"));
    expect(legacyRes.status).toBe(400);
    expect(findMany).not.toHaveBeenCalled();
  });

  it("queries all dailies up to until when since is omitted", async () => {
    findMany.mockResolvedValue([{ day: 1, date: "2026-12-07", mode: "classic", pokemonId: 1 }]);

    const res = await GET(new Request("http://localhost/api/dailies?until=2026-12-08"));

    expect(res.status).toBe(200);
    expect(findMany).toHaveBeenCalledWith({
      where: { date: { lte: "2026-12-08" } },
      orderBy: [{ date: "asc" }, { day: "asc" }],
    });
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it("queries strictly after since and up to until when both are provided", async () => {
    findMany.mockResolvedValue([]);

    const res = await GET(
      new Request("http://localhost/api/dailies?since=2026-12-05&until=2026-12-08"),
    );

    expect(res.status).toBe(200);
    expect(findMany).toHaveBeenCalledWith({
      where: { date: { lte: "2026-12-08", gt: "2026-12-05" } },
      orderBy: [{ date: "asc" }, { day: "asc" }],
    });
  });

  it("short-circuits without hitting Prisma when since >= until", async () => {
    const res = await GET(
      new Request("http://localhost/api/dailies?since=2026-12-08&until=2026-12-08"),
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
  });
});

import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { getPrisma } from "@/lib/prisma";

const dailiesQuerySchema = z.object({
  until: z.iso.date(),
  since: z.iso.date().optional(),
});

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);

  // Object.fromEntries only includes defined keys, so the optional params won't be included if they are missing.
  const parsed = dailiesQuerySchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid or missing until/since query parameter" },
      { status: 400 },
    );
  }

  const query = parsed.data;
  if (query.since && query.since >= query.until) {
    return Response.json([], {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  const prisma = getPrisma();
  try {
    const dailies = await prisma.daily.findMany({
      where: {
        date: {
          lte: query.until,
          ...(query.since ? { gt: query.since } : {}),
        },
      },
      orderBy: [{ date: "asc" }, { day: "asc" }],
    });

    return Response.json(dailies, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Failed to fetch daily entries:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

export const Route = createFileRoute("/api/dailies")({
  server: {
    handlers: {
      GET: ({ request }) => GET(request),
    },
  },
});

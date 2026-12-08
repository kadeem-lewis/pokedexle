import { z } from "zod";
import { DailyMode } from "@/app/generated/prisma/enums";
import { getPrisma } from "@/lib/prisma";

const dailiesQuerySchema = z.object({
  date: z.iso.date(),
  mode: z.enum(DailyMode).optional(),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const modeParam = url.searchParams.get("mode");
  const parsed = dailiesQuerySchema.safeParse({
    date: url.searchParams.get("date"),
    mode: modeParam ?? undefined,
  });

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid or missing date/mode query parameter" },
      { status: 400 },
    );
  }

  const { date, mode } = parsed.data;
  const prisma = getPrisma();
  try {
    const dailies = await prisma.daily.findMany({
      where: {
        date,
        ...(mode ? { mode } : {}),
      },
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

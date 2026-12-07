import { z } from "zod";
import { getPrisma } from "@/lib/prisma";

const dailiesQuerySchema = z.object({
  date: z.iso.date(),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = dailiesQuerySchema.safeParse({
    date: url.searchParams.get("date"),
  });

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid or missing date query parameter" },
      { status: 400 },
    );
  }

  const { date } = parsed.data;
  const prisma = getPrisma();
  try {
    const dailies = await prisma.daily.findUnique({
      where: {
        date,
      },
    });
    return Response.json(dailies, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Failed to fetch daily entry:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

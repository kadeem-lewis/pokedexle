import { getPrisma } from "@/lib/prisma";
import { tryToDateString } from "@/helpers/Date";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const dateString = url.searchParams.get("date");

  if (!dateString) {
    return Response.json(
      { error: "Missing date query parameter" },
      { status: 400 },
    );
  }

  const date = tryToDateString(dateString);
  if (!date) {
    return Response.json(
      { error: "Invalid date query parameter" },
      { status: 400 },
    );
  }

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

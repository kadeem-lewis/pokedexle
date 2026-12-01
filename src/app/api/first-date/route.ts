import { getPrisma } from "@/lib/prisma";

export async function GET() {
  const prisma = getPrisma();
  try {
    const firstDate = await prisma.daily.findUnique({
      where: {
        day: 1,
      },
    });
    return Response.json(firstDate);
  } catch (error) {
    console.error("Failed to fetch first daily date:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

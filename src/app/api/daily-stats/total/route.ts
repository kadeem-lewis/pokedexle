import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

export async function GET() {
  const prisma = getPrisma();

  try {
    const result = await prisma.dailyStats.aggregate({
      _sum: { plays: true },
    });

    return NextResponse.json(
      { plays: result._sum.plays ?? 0 },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    console.error("Failed to fetch total plays:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}

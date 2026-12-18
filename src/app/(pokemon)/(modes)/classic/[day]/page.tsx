import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DailyGame from "../_components/DailyGame";

export const metadata: Metadata = {
  title: "Classic",
  description: "Guess the Pokémon based on hints from previous guesses",
  robots: {
    index: false,
    follow: true,
  },
};

type ClassicArchiveProps = {
  params: Promise<{ day: string }>;
};

export default async function ClassicArchive({ params }: ClassicArchiveProps) {
  const { day } = await params;
  const dayNumber = Number(day);
  if (!/^\d+$/.test(day) || dayNumber < 1) notFound();

  return <DailyGame day={dayNumber} />;
}

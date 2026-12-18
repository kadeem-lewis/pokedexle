import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DailyGame from "../_components/DailyGame";

export const metadata: Metadata = {
  title: "Who's That Pokémon Archive",
  description: "Complete past daily Pokédexle Who's That Pokémon puzzles",
  robots: {
    index: false,
    follow: true,
  },
};

type WhosThatPokemonArchiveProps = {
  params: Promise<{ day: string }>;
};

export default async function WhosThatPokemonArchive({ params }: WhosThatPokemonArchiveProps) {
  const { day } = await params;
  const dayNumber = Number(day);
  if (!/^\d+$/.test(day) || dayNumber < 1) notFound();

  return <DailyGame day={dayNumber} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DailyGame from "../_components/DailyGame";

type WhosThatPokemonArchiveProps = {
  params: Promise<{ day: string }>;
};

export async function generateMetadata({ params }: WhosThatPokemonArchiveProps): Promise<Metadata> {
  const { day } = await params;
  const dayNumber = Number(day);
  if (!/^\d+$/.test(day) || dayNumber < 1) notFound();

  const description = "Complete past daily Pokédexle Who's That Pokémon puzzles";

  return {
    title: `Who's That Pokémon Day #${dayNumber}`,
    description,
    openGraph: {
      title: `Pokédexle Who's That Pokémon — Day #${dayNumber}`,
      description,
      url: `/whosthatpokemon/${dayNumber}`,
      siteName: "Pokédexle",
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function WhosThatPokemonArchive({ params }: WhosThatPokemonArchiveProps) {
  const { day } = await params;
  const dayNumber = Number(day);
  if (!/^\d+$/.test(day) || dayNumber < 1) notFound();

  return <DailyGame day={dayNumber} />;
}

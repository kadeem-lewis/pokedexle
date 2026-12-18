import type { Metadata } from "next";
import DailyGame from "./_components/DailyGame";

export const metadata: Metadata = {
  title: "Who's That Pokémon",
  description: "Guess the Pokémon based on the image",
  openGraph: {
    title: "Pokedéxle Who's That Pokémon",
    description: "Guess the Pokémon based on the image",
  },
  alternates: {
    canonical: "/whosthatpokemon",
  },
};

export default function WhosThatPokemon() {
  return <DailyGame />;
}

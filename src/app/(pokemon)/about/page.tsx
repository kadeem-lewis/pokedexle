import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "Learn more about Pokedexle, a fan-made Pokémon guessing game.",
  openGraph: {
    title: "About Pokédexle",
    description: "Learn more about Pokedexle, a fan-made Pokémon guessing game.",
    url: "/about",
    siteName: "Pokédexle",
  },
  alternates: {
    canonical: "/about",
  },
};

export default function About() {
  return (
    <div className="text-2xl">
      <p>
        Pokedexle is a variety of different games themed around Guessing Pokemon. It was heavily
        inspired by games such as Wordle, Squirdle, Pokedexle.app and Loldle
      </p>
      <hr />
      <p>
        Created by Redeemr. Special thanks to PokeApi for supplying all the pokemon data and sprites
      </p>
    </div>
  );
}

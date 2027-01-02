import { createFileRoute } from "@tanstack/react-router";
import { seo } from "@/utils/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    seo({
      title: "Pokédexle | About",
      description: "Learn more about Pokedexle, a fan-made Pokémon guessing game.",
      path: "/about",
    }),
  component: About,
});

function About() {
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

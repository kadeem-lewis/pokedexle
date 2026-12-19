import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_pokemon/about")({
  head: () => ({
    meta: [
      { title: "Pokédexle | About" },
      {
        name: "description",
        content: "Learn more about Pokedexle, a fan-made Pokémon guessing game.",
      },
      { property: "og:title", content: "About Pokédexle" },
      {
        property: "og:description",
        content: "Learn more about Pokedexle, a fan-made Pokémon guessing game.",
      },
      { property: "og:url", content: "https://pokedexle.com/about" },
      { property: "og:site_name", content: "Pokédexle" },
    ],
    links: [{ rel: "canonical", href: "https://pokedexle.com/about" }],
  }),
  component: About,
});

function About() {
  return (
    <div className="text-2xl">
      <p>
        Pokedexle is a variety of different games themed around Guessing Pokemon.
        It was heavily inspired by games such as Wordle, Squirdle, Pokedexle.app
        and Loldle
      </p>
      <hr />
      <p>
        Created by Redeemr. Special thanks to PokeApi for supplying all the
        pokemon data and sprites
      </p>
    </div>
  );
}

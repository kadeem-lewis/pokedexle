import { createFileRoute } from "@tanstack/react-router";
import DailyGame from "@/features/whosthatpokemon/DailyGame";

export const Route = createFileRoute("/_pokemon/_modes/whosthatpokemon/")({
  head: () => ({
    meta: [
      { title: "Pokédexle | Who's That Pokémon" },
      {
        name: "description",
        content: "Guess the Pokémon based on the image",
      },
      { property: "og:title", content: "Pokédexle Who's That Pokémon" },
      {
        property: "og:description",
        content: "Guess the Pokémon based on the image",
      },
      { property: "og:url", content: "https://pokedexle.com/whosthatpokemon" },
      { property: "og:site_name", content: "Pokédexle" },
    ],
    links: [
      { rel: "canonical", href: "https://pokedexle.com/whosthatpokemon" },
    ],
  }),
  component: () => <DailyGame />,
});

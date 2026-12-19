import { createFileRoute } from "@tanstack/react-router";
import UnlimitedGame from "@/features/classic/UnlimitedGame";
import { unlimitedSearchSchema } from "@/lib/searchSchemas";

export const Route = createFileRoute("/_pokemon/_modes/classic/unlimited")({
  validateSearch: unlimitedSearchSchema,
  head: () => ({
    meta: [
      { title: "Pokédexle | Classic Unlimited" },
      {
        name: "description",
        content: "Guess the Pokémon based on hints from previous guesses",
      },
      { property: "og:title", content: "Pokédexle Classic Unlimited" },
      {
        property: "og:description",
        content: "Guess the Pokémon based on hints from previous guesses",
      },
      {
        property: "og:url",
        content: "https://pokedexle.com/classic/unlimited",
      },
      { property: "og:site_name", content: "Pokédexle" },
    ],
    links: [
      { rel: "canonical", href: "https://pokedexle.com/classic/unlimited" },
    ],
  }),
  component: UnlimitedGame,
});

import { createFileRoute } from "@tanstack/react-router";
import DailyGame from "@/features/classic/DailyGame";

export const Route = createFileRoute("/_pokemon/_modes/classic/")({
  head: () => ({
    meta: [
      { title: "Pokédexle | Classic" },
      {
        name: "description",
        content: "Guess the Pokémon based on hints from previous guesses",
      },
      { property: "og:title", content: "Pokédexle Classic" },
      {
        property: "og:description",
        content: "Guess the Pokémon based on hints from previous guesses",
      },
      { property: "og:url", content: "https://pokedexle.com/classic" },
      { property: "og:site_name", content: "Pokédexle" },
    ],
    links: [{ rel: "canonical", href: "https://pokedexle.com/classic" }],
  }),
  component: () => <DailyGame />,
});

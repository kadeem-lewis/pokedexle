import { createFileRoute } from "@tanstack/react-router";
import DailyGame from "@/components/game/classic/DailyGame";
import { seo } from "@/utils/seo";

export const Route = createFileRoute("/_modes/classic/")({
  head: () =>
    seo({
      title: "Pokédexle | Classic",
      description: "Guess the Pokémon based on hints from previous guesses",
      path: "/classic",
    }),
  component: DailyGame,
});

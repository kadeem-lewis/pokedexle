import { createFileRoute } from "@tanstack/react-router";
import DailyGame from "@/components/game/whosthatpokemon/DailyGame";
import { seo } from "@/utils/seo";

export const Route = createFileRoute("/_modes/whosthatpokemon/")({
  head: () =>
    seo({
      title: "Pokédexle | Who's That Pokémon",
      description: "Guess the Pokémon based on the image",
      path: "/whosthatpokemon",
    }),
  component: DailyGame,
});

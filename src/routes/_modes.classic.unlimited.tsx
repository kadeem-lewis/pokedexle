import { createFileRoute } from "@tanstack/react-router";
import UnlimitedGame from "@/components/game/classic/UnlimitedGame";
import { unlimitedSearchSchema } from "@/lib/searchSchemas";
import { seo } from "@/utils/seo";

export const Route = createFileRoute("/_modes/classic/unlimited")({
  validateSearch: unlimitedSearchSchema,
  head: () =>
    seo({
      title: "Pokédexle | Classic Unlimited",
      description: "Guess the Pokémon based on hints from previous guesses",
      path: "/classic/unlimited",
    }),
  component: UnlimitedGame,
});

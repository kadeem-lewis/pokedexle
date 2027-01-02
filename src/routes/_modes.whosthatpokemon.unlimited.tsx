import { createFileRoute } from "@tanstack/react-router";
import UnlimitedGame from "@/components/game/whosthatpokemon/UnlimitedGame";
import { unlimitedSearchSchema } from "@/lib/searchSchemas";
import { seo } from "@/utils/seo";

export const Route = createFileRoute("/_modes/whosthatpokemon/unlimited")({
  validateSearch: unlimitedSearchSchema,
  head: () =>
    seo({
      title: "Pokédexle | Who's That Pokémon Unlimited",
      description: "Guess the Pokémon based on the image",
      path: "/whosthatpokemon/unlimited",
    }),
  component: UnlimitedGame,
});

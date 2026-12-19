import { createFileRoute } from "@tanstack/react-router";
import UnlimitedGame from "@/features/whosthatpokemon/UnlimitedGame";
import { unlimitedSearchSchema } from "@/lib/searchSchemas";

export const Route = createFileRoute(
  "/_pokemon/_modes/whosthatpokemon/unlimited",
)({
  validateSearch: unlimitedSearchSchema,
  head: () => ({
    meta: [
      { title: "Pokédexle | Who's That Pokémon Unlimited" },
      {
        name: "description",
        content: "Guess the Pokémon based on the image",
      },
      {
        property: "og:title",
        content: "Pokédexle Who's That Pokémon Unlimited",
      },
      {
        property: "og:description",
        content: "Guess the Pokémon based on the image",
      },
      {
        property: "og:url",
        content: "https://pokedexle.com/whosthatpokemon/unlimited",
      },
      { property: "og:site_name", content: "Pokédexle" },
    ],
    links: [
      {
        rel: "canonical",
        href: "https://pokedexle.com/whosthatpokemon/unlimited",
      },
    ],
  }),
  component: UnlimitedGame,
});

import { createFileRoute } from "@tanstack/react-router";
import Archive from "@/features/archive/Archive";
import { archiveSearchSchema } from "@/lib/searchSchemas";

export const Route = createFileRoute("/_pokemon/archive")({
  validateSearch: archiveSearchSchema,
  head: () => ({
    meta: [
      { title: "Pokédexle | Archive" },
      {
        name: "description",
        content: "Play past daily Pokédexle puzzles from the very first day.",
      },
      { property: "og:title", content: "Pokédexle Archive" },
      {
        property: "og:description",
        content: "Play past daily Pokédexle puzzles from the very first day.",
      },
      { property: "og:url", content: "https://pokedexle.com/archive" },
      { property: "og:site_name", content: "Pokédexle" },
    ],
    links: [{ rel: "canonical", href: "https://pokedexle.com/archive" }],
  }),
  component: Archive,
});

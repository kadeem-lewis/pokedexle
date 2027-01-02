import { createFileRoute } from "@tanstack/react-router";
import Archive from "@/components/game/archive/Archive";
import { archiveSearchSchema } from "@/lib/searchSchemas";
import { seo } from "@/utils/seo";

export const Route = createFileRoute("/archive")({
  validateSearch: archiveSearchSchema,
  head: () =>
    seo({
      title: "Pokédexle | Archive",
      description: "Play past daily Pokédexle puzzles from the very first day.",
      path: "/archive",
    }),
  component: Archive,
});

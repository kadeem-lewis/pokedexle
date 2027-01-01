import { createFileRoute } from "@tanstack/react-router";
import DailyGame from "@/components/game/classic/DailyGame";
import { parseDayParam } from "@/lib/searchSchemas";

export const Route = createFileRoute("/_modes/classic/$day")({
  beforeLoad: ({ params }) => ({
    dayNumber: parseDayParam(params.day),
  }),
  head: ({ params }) => {
    const dayNumber = Number(params.day);
    const description = "Complete past daily Pokédexle Classic puzzles";
    return {
      meta: [
        { title: `Pokédexle | Classic Day #${dayNumber}` },
        { name: "description", content: description },
        {
          property: "og:title",
          content: `Pokédexle Classic — Day #${dayNumber}`,
        },
        { property: "og:description", content: description },
        {
          property: "og:url",
          content: `https://pokedexle.com/classic/${dayNumber}`,
        },
        { property: "og:site_name", content: "Pokédexle" },
        { name: "robots", content: "noindex, follow" },
      ],
    };
  },
  component: ClassicArchive,
});

function ClassicArchive() {
  const { dayNumber } = Route.useRouteContext();
  return <DailyGame day={dayNumber} />;
}

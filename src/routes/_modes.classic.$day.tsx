import { createFileRoute } from "@tanstack/react-router";
import DailyGame from "@/components/game/classic/DailyGame";
import { parseDayParam } from "@/lib/searchSchemas";
import { seo } from "@/utils/seo";

export const Route = createFileRoute("/_modes/classic/$day")({
  beforeLoad: ({ params }) => ({
    dayNumber: parseDayParam(params.day),
  }),
  head: ({ params }) => {
    const dayNumber = Number(params.day);
    return seo({
      title: `Pokédexle | Classic Day #${dayNumber}`,
      description: "Complete past daily Pokédexle Classic puzzles",
      path: `/classic/${dayNumber}`,
      noIndex: true,
    });
  },
  component: ClassicArchive,
});

function ClassicArchive() {
  const { dayNumber } = Route.useRouteContext();
  return <DailyGame day={dayNumber} />;
}

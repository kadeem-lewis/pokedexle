import { createFileRoute } from "@tanstack/react-router";
import DailyGame from "@/components/game/whosthatpokemon/DailyGame";
import { parseDayParam } from "@/lib/searchSchemas";
import { seo } from "@/utils/seo";

export const Route = createFileRoute("/_modes/whosthatpokemon/$day")({
  beforeLoad: ({ params }) => ({
    dayNumber: parseDayParam(params.day),
  }),
  head: ({ params }) => {
    const dayNumber = Number(params.day);
    return seo({
      title: `Pokédexle | Who's That Pokémon Day #${dayNumber}`,
      description: "Complete past daily Pokédexle Who's That Pokémon puzzles",
      path: `/whosthatpokemon/${dayNumber}`,
      noIndex: true,
    });
  },
  component: WhosThatPokemonArchive,
});

function WhosThatPokemonArchive() {
  const { dayNumber } = Route.useRouteContext();
  return <DailyGame day={dayNumber} />;
}

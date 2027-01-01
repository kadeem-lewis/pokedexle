import { createFileRoute } from "@tanstack/react-router";
import DailyGame from "@/components/game/whosthatpokemon/DailyGame";
import { parseDayParam } from "@/lib/searchSchemas";

export const Route = createFileRoute("/_modes/whosthatpokemon/$day")({
  beforeLoad: ({ params }) => ({
    dayNumber: parseDayParam(params.day),
  }),
  head: ({ params }) => {
    const dayNumber = Number(params.day);
    const description = "Complete past daily Pokédexle Who's That Pokémon puzzles";
    return {
      meta: [
        { title: `Pokédexle | Who's That Pokémon Day #${dayNumber}` },
        { name: "description", content: description },
        {
          property: "og:title",
          content: `Pokédexle Who's That Pokémon — Day #${dayNumber}`,
        },
        { property: "og:description", content: description },
        {
          property: "og:url",
          content: `https://pokedexle.com/whosthatpokemon/${dayNumber}`,
        },
        { property: "og:site_name", content: "Pokédexle" },
        { name: "robots", content: "noindex, follow" },
      ],
    };
  },
  component: WhosThatPokemonArchive,
});

function WhosThatPokemonArchive() {
  const { dayNumber } = Route.useRouteContext();
  return <DailyGame day={dayNumber} />;
}

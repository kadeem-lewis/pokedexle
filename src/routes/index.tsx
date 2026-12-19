import { createFileRoute } from "@tanstack/react-router";
import LinkCard from "@/components/ui/LinkCard";
import TotalPlaysItem from "@/components/TotalPlaysItem";
import { getTotalPlays } from "@/helpers/dailyStats.functions";

const NAV_LINKS = [
  {
    title: "Classic",
    description: "Guess the Pokémon",
    to: "/classic" as const,
    background: "/svgs/endless-constellation.svg",
  },
  {
    title: "Who's that Pokémon?",
    description: "Guess the Pokémon based on the image",
    to: "/whosthatpokemon" as const,
    background: "/svgs/hollowed-boxes.svg",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pokédexle - Daily Pokémon Puzzles" },
      {
        name: "description",
        content: "A variety of different game modes themed around guessing all things pokemon",
      },
      { property: "og:title", content: "Pokédexle - Daily Pokémon Puzzles" },
      {
        property: "og:description",
        content: "A variety of different game modes themed around guessing all things pokemon",
      },
      { property: "og:url", content: "https://pokedexle.com/" },
      { property: "og:site_name", content: "Pokédexle" },
    ],
    links: [{ rel: "canonical", href: "https://pokedexle.com/" }],
  }),
  loader: () => getTotalPlays(),
  component: Home,
});

function Home() {
  const { plays } = Route.useLoaderData();
  return (
    <div className="flex flex-col gap-4">
      <h2 className="border-opacity-75 bg-opacity-75 border-y-8 border-double border-y-primary-accent bg-primary-accent bg-clip-padding py-2 text-center font-pokemon-ds text-3xl text-white">
        Test your Pokémon Knowledge
      </h2>
      <TotalPlaysItem plays={plays} />
      <div className="flex flex-col gap-4">
        {NAV_LINKS.map((link) => (
          <LinkCard
            title={link.title}
            description={link.description}
            to={link.to}
            background={link.background}
            key={link.title}
          />
        ))}
      </div>
    </div>
  );
}

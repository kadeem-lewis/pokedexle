import { createFileRoute } from "@tanstack/react-router";
import LinkCard from "@/components/ui/LinkCard";
import TotalPlaysItem from "@/components/game/TotalPlaysItem";
import { getTotalPlays } from "@/utils/dailyStats.functions";
import { seo } from "@/utils/seo";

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
  loader: () => getTotalPlays(),
  head: () =>
    seo({
      title: "Pokédexle - Daily Pokémon Puzzles",
      description: "A variety of different game modes themed around guessing all things pokemon",
      path: "/",
    }),
  component: Home,
});

function Home() {
  const { plays } = Route.useLoaderData();
  return (
    <div className="flex flex-col gap-4">
      <h2 className="border-y-8 border-double border-y-primary-accent/75 bg-primary-accent/75 bg-clip-padding py-2 text-center font-pokemon-ds text-3xl text-white">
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

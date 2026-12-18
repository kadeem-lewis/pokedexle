import { Metadata } from "next";
import LinkCard from "@/components/ui/LinkCard";
import TotalPlaysItem from "@/components/TotalPlaysItem";

export const metadata: Metadata = {
  title: {
    absolute: "Pokédexle - Daily Pokémon Puzzles",
  },
  description: "A variety of different game modes themed around guessing all things pokemon",
  openGraph: {
    title: "Pokédexle - Daily Pokémon Puzzles",
    description: "A variety of different game modes themed around guessing all things pokemon",
    url: "/",
    siteName: "Pokédexle",
  },
  alternates: {
    canonical: "/",
  },
};

const NAV_LINKS = [
  {
    title: "Classic",
    description: "Guess the Pokémon",
    path: "/classic",
    background: "/svgs/endless-constellation.svg",
  },
  {
    title: "Who's that Pokémon?",
    description: "Guess the Pokémon based on the image",
    path: "/whosthatpokemon",
    background: "/svgs/hollowed-boxes.svg",
  },
];
export default function Home() {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="border-opacity-75 bg-opacity-75 border-y-8 border-double border-y-primary-accent bg-primary-accent bg-clip-padding py-2 text-center font-pokemon-ds text-3xl text-white">
        Test your Pokémon Knowledge
      </h2>
      <TotalPlaysItem />
      <div className="flex flex-col gap-4">
        {NAV_LINKS.map((link) => (
          <LinkCard
            title={link.title}
            description={link.description}
            path={link.path}
            background={link.background}
            key={link.title}
          />
        ))}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import UnlimitedGame from "../_components/UnlimitedGame";

export const metadata: Metadata = {
  title: "Who's That Pokémon Unlimited",
  description: "Guess the Pokémon based on the image",
  openGraph: {
    title: "Pokédexle Who's That Pokémon Unlimited",
    description: "Guess the Pokémon based on the image",
    url: "/whosthatpokemon/unlimited",
    siteName: "Pokédexle",
  },
  alternates: {
    canonical: "/whosthatpokemon/unlimited",
  },
};

export default function Unlimited() {
  return <UnlimitedGame />;
}

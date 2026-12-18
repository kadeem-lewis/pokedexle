import type { Metadata } from "next";
import UnlimitedGame from "../_components/UnlimitedGame";

export const metadata: Metadata = {
  title: "Classic Unlimited",
  description: "Guess the Pokémon based on hints from previous guesses",
  openGraph: {
    title: "Pokédexle Classic Unlimited",
    description: "Guess the Pokémon based on hints from previous guesses",
    url: "/classic/unlimited",
    siteName: "Pokédexle",
  },
  alternates: {
    canonical: "/classic/unlimited",
  },
};

export default function Unlimited() {
  return <UnlimitedGame />;
}

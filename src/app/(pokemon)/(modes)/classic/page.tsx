import type { Metadata } from "next";
import DailyGame from "./_components/DailyGame";

export const metadata: Metadata = {
  title: "Classic",
  description: "Guess the Pokémon based on hints from previous guesses",
  openGraph: {
    title: "Pokédexle Classic",
    description: "Guess the Pokémon based on hints from previous guesses",
    url: "/classic",
    siteName: "Pokédexle",
  },
  alternates: {
    canonical: "/classic",
  },
};

export default function Classic() {
  return <DailyGame />;
}

import type { Metadata } from "next";
import DailyGame from "./_components/DailyGame";

export const metadata: Metadata = {
  title: "Classic",
  description: "Guess the Pokémon based on hints from previous guesses",
};

export default function Classic() {
  return <DailyGame />;
}

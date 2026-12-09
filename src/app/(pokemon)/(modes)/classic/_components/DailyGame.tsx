"use client";
import { useAtomValue } from "jotai";
import { classicDailyAtom } from "@/atoms/DailyAtoms";
import { Skeleton } from "@/components/ui/Skeleton";
import DailyUnavailable from "@/app/(pokemon)/_components/DailyUnavailable";
import PokemonFeedback from "./PokemonFeedback";

export default function DailyGame() {
  // undefined = loading, null = no puzzle cached, otherwise { puzzle, progress } from Dexie.
  const daily = useAtomValue(classicDailyAtom);

  if (daily === undefined) return <Skeleton className="h-48" />;
  if (daily === null) return <DailyUnavailable />;

  return <PokemonFeedback correctAnswerId={daily.puzzle.pokemonId} />;
}

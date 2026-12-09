"use client";
import { useAtomValue } from "jotai";
import { whosthatpokemonDailyAtom } from "@/atoms/DailyAtoms";
import ImagePanel from "./ImagePanel";
import DailyUnavailable from "@/app/(pokemon)/_components/DailyUnavailable";
import { Skeleton } from "@/components/ui/Skeleton";

export default function DailyGame() {
  // undefined = loading, null = no puzzle cached, otherwise { puzzle, progress } from Dexie.
  const daily = useAtomValue(whosthatpokemonDailyAtom);

  if (daily === undefined) return <Skeleton className="h-48" />;
  if (daily === null) return <DailyUnavailable />;

  return <ImagePanel correctAnswerId={daily.puzzle.pokemonId} />;
}

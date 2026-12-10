"use client";
import { useEffect } from "react";
import { useAtom, useAtomValue } from "jotai";
import {
  whosthatpokemonDailyAtom,
  whosthatpokemonDayAtom,
} from "@/atoms/DailyAtoms";
import ImagePanel from "./ImagePanel";
import DailyUnavailable from "@/app/(pokemon)/_components/DailyUnavailable";
import { Skeleton } from "@/components/ui/Skeleton";

type DailyGameProps = {
  day?: number | null;
};

export default function DailyGame({ day = null }: DailyGameProps) {
  const [currentDay, setCurrentDay] = useAtom(whosthatpokemonDayAtom);
  const daily = useAtomValue(whosthatpokemonDailyAtom);

  useEffect(() => {
    setCurrentDay(day);
    return () => setCurrentDay(null);
  }, [day, setCurrentDay]);

  // Until the atom points at the day this page asked for, don't show the previous puzzle.
  if (currentDay !== day || daily === undefined) {
    return <Skeleton className="h-48" />;
  }
  if (daily === null) return <DailyUnavailable />;

  return <ImagePanel correctAnswerId={daily.puzzle.pokemonId} />;
}

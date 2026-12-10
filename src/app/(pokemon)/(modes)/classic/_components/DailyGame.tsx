"use client";
import { useEffect } from "react";
import { useAtom, useAtomValue } from "jotai";
import { classicDailyAtom, classicDayAtom } from "@/atoms/DailyAtoms";
import { Skeleton } from "@/components/ui/Skeleton";
import DailyUnavailable from "@/app/(pokemon)/_components/DailyUnavailable";
import PokemonFeedback from "./PokemonFeedback";

type DailyGameProps = {
  day?: number | null;
};

export default function DailyGame({ day = null }: DailyGameProps) {
  const [currentDay, setCurrentDay] = useAtom(classicDayAtom);
  const daily = useAtomValue(classicDailyAtom);

  useEffect(() => {
    setCurrentDay(day);
    return () => setCurrentDay(null);
  }, [day, setCurrentDay]);

  // Until the atom points at the day this page asked for, don't show the previous puzzle.
  if (currentDay !== day || daily === undefined) {
    return <Skeleton className="h-48" />;
  }
  if (daily === null) return <DailyUnavailable />;

  return <PokemonFeedback correctAnswerId={daily.puzzle.pokemonId} />;
}

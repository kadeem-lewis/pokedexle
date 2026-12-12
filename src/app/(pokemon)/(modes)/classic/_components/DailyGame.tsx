"use client";
import { useEffect } from "react";
import { useAtom, useAtomValue } from "jotai";
import { classicDailyAtom, classicDayAtom } from "@/atoms/DailyAtoms";
import { useGameState } from "@/hooks/useGameState";
import { Skeleton } from "@/components/ui/Skeleton";
import DailyUnavailable from "@/app/(pokemon)/_components/DailyUnavailable";
import PokemonFeedback from "./PokemonFeedback";
import PokemonSearch from "@/app/(pokemon)/_components/PokemonSearch";
import DailyCommunityStats from "@/app/(pokemon)/_components/DailyCommunityStats";
import PokemonTypes from "@/app/(pokemon)/_components/PokemonTypes";
import Attempts from "@/app/(pokemon)/_components/Attempts";

type DailyGameProps = {
  day?: number | null;
};

export default function DailyGame({ day = null }: DailyGameProps) {
  const [currentDay, setCurrentDay] = useAtom(classicDayAtom);
  const daily = useAtomValue(classicDailyAtom);
  const { isGameOver } = useGameState();

  useEffect(() => {
    setCurrentDay(day);
    return () => setCurrentDay(null);
  }, [day, setCurrentDay]);

  // Until the atom points at the day this page asked for, don't show the previous puzzle.
  if (currentDay !== day || daily === undefined) {
    return <Skeleton className="h-48" />;
  }
  if (daily === null) return <DailyUnavailable />;

  return (
    <div className="flex flex-col gap-2">
      <Attempts />
      <PokemonFeedback correctAnswerId={daily.puzzle.pokemonId} />
      {!isGameOver && (
        <div className="flex flex-col gap-0.5">
          <PokemonSearch />
          <DailyCommunityStats />
        </div>
      )}
      <PokemonTypes />
    </div>
  );
}

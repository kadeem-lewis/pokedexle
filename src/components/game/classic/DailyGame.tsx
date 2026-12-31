"use client";
import { useEffect } from "react";
import { useAtom, useAtomValue } from "jotai";
import { classicDailyAtom, classicDayAtom } from "@/atoms/DailyAtoms";
import { useGameState } from "@/hooks/useGameState";
import { Skeleton } from "@/components/ui/Skeleton";
import DailyUnavailable from "@/components/game/DailyUnavailable";
import PokemonFeedback from "./PokemonFeedback";
import PokemonSearch from "@/components/game/PokemonSearch";
import DailyCommunityStats from "@/components/game/DailyCommunityStats";
import PokemonTypes from "@/components/game/PokemonTypes";
import Attempts from "@/components/game/Attempts";
import { GameOverDetails, GameOverResult } from "@/components/game/GameOver";
import DailyGuessDistribution from "@/components/game/DailyGuessDistribution";
import { useSubmission } from "@/hooks/useSubmission";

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

  useSubmission(daily?.progress);

  // Until the atom points at the day this page asked for, don't show the previous puzzle.
  if (currentDay !== day || daily === undefined) {
    return <Skeleton className="h-48" />;
  }
  if (daily === null) return <DailyUnavailable />;

  return (
    <div className="flex flex-col gap-4">
      <Attempts attempts={daily.progress?.attempts} guessedItems={daily.progress?.guessedIds} />
      <GameOverResult correctAnswerId={daily.puzzle.pokemonId} />
      <PokemonFeedback correctAnswerId={daily.puzzle.pokemonId} />
      {!isGameOver && (
        <div className="flex flex-col gap-0.5">
          <PokemonSearch />
          <DailyCommunityStats day={daily.puzzle.day} mode="classic" />
        </div>
      )}
      <PokemonTypes />
      <GameOverDetails>
        <DailyGuessDistribution day={daily.puzzle.day} mode="classic" />
      </GameOverDetails>
    </div>
  );
}

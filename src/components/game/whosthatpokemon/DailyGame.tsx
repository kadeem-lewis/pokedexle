"use client";
import { useEffect } from "react";
import { useAtom, useAtomValue } from "jotai";
import { useGameState } from "@/hooks/useGameState";
import { whosthatpokemonDailyAtom, whosthatpokemonDayAtom } from "@/atoms/DailyAtoms";
import ImagePanel from "./ImagePanel";
import DailyUnavailable from "@/components/game/DailyUnavailable";
import { Skeleton } from "@/components/ui/Skeleton";
import DailyCommunityStats from "@/components/game/DailyCommunityStats";
import PokemonSearch from "@/components/game/PokemonSearch";
import PokemonTypes from "@/components/game/PokemonTypes";
import Attempts from "@/components/game/Attempts";
import { GameOverDetails, GameOverResult } from "@/components/game/GameOver";
import DailyGuessDistribution from "@/components/game/DailyGuessDistribution";
import { useSubmission } from "@/hooks/useSubmission";

type DailyGameProps = {
  day?: number | null;
};

export default function DailyGame({ day = null }: DailyGameProps) {
  const [currentDay, setCurrentDay] = useAtom(whosthatpokemonDayAtom);
  const daily = useAtomValue(whosthatpokemonDailyAtom);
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
      <GameOverResult correctAnswerId={daily.puzzle.pokemonId} showReveal={false} />
      <ImagePanel correctAnswerId={daily.puzzle.pokemonId} />
      {!isGameOver && (
        <div className="flex flex-col gap-0.5">
          <PokemonSearch />
          <DailyCommunityStats day={daily.puzzle.day} mode="whosthatpokemon" />
        </div>
      )}
      <PokemonTypes />
      <GameOverDetails>
        <DailyGuessDistribution day={daily.puzzle.day} mode="whosthatpokemon" />
      </GameOverDetails>
    </div>
  );
}

"use client";
import { useEffect } from "react";
import Image from "next/image";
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
import GameOver from "@/app/(pokemon)/_components/GameOver";
import { getPokemon } from "@/constants/pokedex";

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
    <div className="flex flex-col gap-4">
      <Attempts attempts={daily.progress?.attempts} guessedItems={daily.progress?.guessedIds} />
      <PokemonFeedback correctAnswerId={daily.puzzle.pokemonId} />
      {isGameOver ? (
        <GameOver>
          <p>
            The secret answer was&nbsp;
            <span className="font-bold capitalize">{getPokemon(daily.puzzle.pokemonId).name}</span>
          </p>
          <Image
            src={getPokemon(daily.puzzle.pokemonId).sprite}
            height={400}
            width={400}
            alt={`${getPokemon(daily.puzzle.pokemonId).name} sprite`}
          />
        </GameOver>
      ) : (
        <div className="flex flex-col gap-0.5">
          <PokemonSearch />
          <DailyCommunityStats />
        </div>
      )}
      <PokemonTypes />
    </div>
  );
}

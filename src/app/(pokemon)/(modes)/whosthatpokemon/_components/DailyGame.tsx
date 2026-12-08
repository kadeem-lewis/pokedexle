"use client";
import {
  whosthatpokemonDailyAtom,
  pokemonToGuessAtom,
  dailyDataAtom,
  dateAtom,
} from "@/atoms/GameAtoms";
import { defaultAttempts } from "@/constants";
import { useAtomValue, useAtom } from "jotai";
import { useEffect } from "react";
import ImagePanel from "./ImagePanel";
import DailyUnavailable from "@/app/(pokemon)/_components/DailyUnavailable";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGameMode } from "@/hooks/useGameMode";
import { getLocalDateString } from "@/helpers/Date";

export default function DailyGame() {
  const { mode } = useGameMode();
  const pokemonToGuess = useAtomValue(pokemonToGuessAtom);
  const activeDate = useAtomValue(dateAtom);
  const [{ data, isPending, isError }] = useAtom(dailyDataAtom);
  const whosThatPokemonDaily = data?.whosthatpokemon;
  const [whosthatpokemonDailyState, setWhosthatpokemonDailyState] = useAtom(
    whosthatpokemonDailyAtom,
  );

  useEffect(() => {
    if (mode !== "whosthatpokemon") return;
    if (!whosThatPokemonDaily?.date || whosThatPokemonDaily.date !== activeDate)
      return;
    if (whosThatPokemonDaily.date > getLocalDateString()) return;

    if (whosThatPokemonDaily.date !== whosthatpokemonDailyState.date) {
      setWhosthatpokemonDailyState((prev) => ({
        ...prev,
        date: whosThatPokemonDaily.date,
        guessedIds: [],
        attempts: defaultAttempts,
      }));
    }
  }, [
    activeDate,
    mode,
    whosthatpokemonDailyState.date,
    setWhosthatpokemonDailyState,
    whosThatPokemonDaily?.date,
  ]);

  if (isPending) return <Skeleton className="h-48" />;
  if (isError) return <DailyUnavailable />;

  return pokemonToGuess.whosthatpokemon !== null ? (
    <ImagePanel correctAnswerId={pokemonToGuess.whosthatpokemon} />
  ) : (
    <DailyUnavailable />
  );
}

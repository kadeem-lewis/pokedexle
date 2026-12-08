"use client";
import {
  pokemonToGuessAtom,
  dailyDataAtom,
  classicDailyAtom,
  dateAtom,
} from "@/atoms/GameAtoms";
import { defaultAttempts } from "@/constants";
import { useAtomValue, useAtom } from "jotai";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import DailyUnavailable from "@/app/(pokemon)/_components/DailyUnavailable";
import PokemonFeedback from "./PokemonFeedback";
import { useGameMode } from "@/hooks/useGameMode";
import { getLocalDateString } from "@/helpers/Date";

export default function DailyGame() {
  const pokemonToGuess = useAtomValue(pokemonToGuessAtom);
  const activeDate = useAtomValue(dateAtom);
  const { mode } = useGameMode();
  const [{ data, isPending, isError }] = useAtom(dailyDataAtom);
  const classicDaily = data?.classic;
  const [classicDailyState, setClassicDailyState] = useAtom(classicDailyAtom);

  useEffect(() => {
    if (mode !== "classic") return;
    if (!classicDaily?.date || classicDaily.date !== activeDate) return;
    if (classicDaily.date > getLocalDateString()) return;

    if (classicDaily.date !== classicDailyState.date) {
      setClassicDailyState((prev) => ({
        ...prev,
        date: classicDaily.date,
        guessedIds: [],
        attempts: defaultAttempts,
      }));
    }
  }, [
    activeDate,
    classicDailyState.date,
    mode,
    setClassicDailyState,
    classicDaily?.date,
  ]);

  if (isPending) return <Skeleton className="h-48" />;
  if (isError) return <DailyUnavailable />;

  return pokemonToGuess.classic !== null ? (
    <PokemonFeedback correctAnswerId={pokemonToGuess.classic} />
  ) : (
    <DailyUnavailable />
  );
}

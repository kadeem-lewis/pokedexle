"use client";
import {
  pokemonToGuessAtom,
  guessedItemsAtom,
  guessAtom,
  dailyDataAtom,
  classicAnswersAtom,
  dateAtom,
} from "@/atoms/GameAtoms";
import { defaultGuesses } from "@/constants";
import { useAtomValue, useAtom, useSetAtom } from "jotai";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import DailyUnavailable from "@/app/(pokemon)/_components/DailyUnavailable";
import PokemonFeedback from "./PokemonFeedback";
import { useGameMode } from "@/hooks/useGameMode";
import { getLocalDateString } from "@/helpers/Date";

export default function DailyGame() {
  const pokemonToGuess = useAtomValue(pokemonToGuessAtom);
  const activeDate = useAtomValue(dateAtom);
  const setGuessedItems = useSetAtom(guessedItemsAtom);
  const setGuesses = useSetAtom(guessAtom);
  const { mode } = useGameMode();
  const [{ data, isPending, isError }] = useAtom(dailyDataAtom);
  const classicDaily = data?.classic;
  const [classicAnswers, setClassicAnswers] = useAtom(classicAnswersAtom);

  useEffect(() => {
    if (mode !== "classic") return;
    if (!classicDaily?.date || classicDaily.date !== activeDate) return;
    if (classicDaily.date > getLocalDateString()) return;

    if (classicDaily.date === classicAnswers.date) {
      setGuessedItems((prev) => ({
        ...prev,
        classic: classicAnswers.answers,
      }));
      setGuesses((prev) => ({
        ...prev,
        classic: defaultGuesses - classicAnswers.answers.length,
      }));
    } else {
      setClassicAnswers((prev) => ({
        ...prev,
        date: classicDaily.date,
        answers: [],
      }));
      setGuessedItems((prev) => ({
        ...prev,
        classic: [],
      }));
      setGuesses((prev) => ({
        ...prev,
        classic: defaultGuesses,
      }));
    }
  }, [
    activeDate,
    classicAnswers.date,
    classicAnswers.answers,
    mode,
    setClassicAnswers,
    setGuessedItems,
    setGuesses,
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

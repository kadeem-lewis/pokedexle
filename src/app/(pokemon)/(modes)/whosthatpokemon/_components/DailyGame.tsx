"use client";
import {
  guessedItemsAtom,
  guessAtom,
  whosthatpokemonAnswersAtom,
  pokemonToGuessAtom,
  dailyDataAtom,
  dateAtom,
} from "@/atoms/GameAtoms";
import { defaultGuesses } from "@/constants";
import { useAtomValue, useAtom, useSetAtom } from "jotai";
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
  const setGuessedItems = useSetAtom(guessedItemsAtom);
  const setGuesses = useSetAtom(guessAtom);
  const [{ data, isPending, isError }] = useAtom(dailyDataAtom);
  const [whosthatpokemonAnswers, setWhosthatpokemonAnswers] = useAtom(
    whosthatpokemonAnswersAtom,
  );

  useEffect(() => {
    if (mode !== "whosthatpokemon") return;
    if (!data?.date || data.date !== activeDate) return;
    if (data.date > getLocalDateString()) return;

    if (data.date === whosthatpokemonAnswers.date) {
      setGuessedItems((prev) => ({
        ...prev,
        whosthatpokemon: whosthatpokemonAnswers.answers,
      }));
      setGuesses((prev) => ({
        ...prev,
        whosthatpokemon:
          defaultGuesses - whosthatpokemonAnswers.answers.length,
      }));
    } else {
      setWhosthatpokemonAnswers((prev) => ({
        ...prev,
        date: data.date,
        answers: [],
      }));
      setGuessedItems((prev) => ({
        ...prev,
        whosthatpokemon: [],
      }));
      setGuesses((prev) => ({
        ...prev,
        whosthatpokemon: defaultGuesses,
      }));
    }
  }, [
    activeDate,
    mode,
    whosthatpokemonAnswers.date,
    whosthatpokemonAnswers.answers,
    setGuessedItems,
    setGuesses,
    setWhosthatpokemonAnswers,
    data?.date,
  ]);

  if (isPending) return <Skeleton className="h-48" />;
  if (isError) return <DailyUnavailable />;

  return pokemonToGuess.whosthatpokemon !== null ? (
    <ImagePanel correctAnswerId={pokemonToGuess.whosthatpokemon} />
  ) : (
    <DailyUnavailable />
  );
}

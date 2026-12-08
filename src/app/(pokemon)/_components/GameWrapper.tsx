"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAtomValue, useAtom, useSetAtom } from "jotai";
import {
  classicPracticeSolutionAtom,
  dailyDataAtom,
  dateAtom,
  pokemonToGuessAtom,
  whosthatpokemonPracticeSolutionAtom,
} from "@/atoms/GameAtoms";
import PokemonTypes from "./PokemonTypes";
import PokemonSearch from "./PokemonSearch";
import { toDailyMode, useGameMode } from "@/hooks/useGameMode";
import { getLocalDateString, isValidDateString } from "@/helpers/Date";
import { useGameState } from "@/hooks/useGameState";
import { pokedex, pokemonMap } from "@/constants/pokedex";

type GameWrapperProps = {
  children: React.ReactNode;
};

export default function GameWrapper({ children }: GameWrapperProps) {
  const { mode, isUnlimited } = useGameMode();
  const { isGameOver } = useGameState();
  const [{ data }] = useAtom(dailyDataAtom);
  const [, setAtomDate] = useAtom(dateAtom);
  const setPokemonToGuess = useSetAtom(pokemonToGuessAtom);
  const classicPracticeSolution = useAtomValue(classicPracticeSolutionAtom);
  const whosthatpokemonPracticeSolution = useAtomValue(
    whosthatpokemonPracticeSolutionAtom,
  );

  const searchParams = useSearchParams();
  const paramDate = searchParams.get("date");

  useEffect(() => {
    const localToday = getLocalDateString();
    const isAllowedDate =
      paramDate !== null &&
      isValidDateString(paramDate) &&
      paramDate <= localToday;

    setAtomDate(isAllowedDate ? paramDate : localToday);
  }, [paramDate, setAtomDate]);

  useEffect(() => {
    // Setting daily values from fetched data
    const dailyClassicPokemon =
      data?.classic?.pokemonId != null &&
      pokemonMap.has(data.classic.pokemonId)
        ? data.classic.pokemonId
        : null;
    const dailyWhosThatPokemon =
      data?.whosthatpokemon?.pokemonId != null &&
      pokemonMap.has(data.whosthatpokemon.pokemonId)
        ? data.whosthatpokemon.pokemonId
        : null;

    // Setting up the initial states
    const initialStates = {
      classic: dailyClassicPokemon,
      whosthatpokemon: dailyWhosThatPokemon,
      classicUnlimited: classicPracticeSolution,
      whosthatpokemonUnlimited: whosthatpokemonPracticeSolution,
    };

    // Getting parameters from search
    const searchParamAnswer = searchParams.has("x")
      ? decodeURIComponent(atob(String(searchParams.get("x"))))
      : null;
    let answer: number | null = null;
    if (searchParamAnswer && !isNaN(Number(searchParamAnswer))) {
      const id = Number(searchParamAnswer);
      if (pokemonMap.has(id)) {
        answer = id;
      }
    }

    // Apply logic based on game mode and available data
    if (answer !== null) {
      if (mode === "classicUnlimited") {
        initialStates.classicUnlimited = answer;
      } else if (mode === "whosthatpokemonUnlimited") {
        initialStates.whosthatpokemonUnlimited = answer;
      }
    } else {
      // If no answer from URL or local storage, assign random pokemon
      const randomPokemonId =
        pokedex[Math.floor(Math.random() * pokedex.length)].id;
      if (mode === "classicUnlimited" && !initialStates.classicUnlimited) {
        initialStates.classicUnlimited = randomPokemonId;
      }
      if (
        mode === "whosthatpokemonUnlimited" &&
        !initialStates.whosthatpokemonUnlimited
      ) {
        initialStates.whosthatpokemonUnlimited = randomPokemonId;
      }
    }

    // Update state atom with these initialized values
    setPokemonToGuess((prev) => ({
      ...prev,
      ...initialStates,
    }));
  }, [
    data,
    searchParams,
    mode,
    setPokemonToGuess,
    classicPracticeSolution,
    whosthatpokemonPracticeSolution,
  ]);

  const dailyMode = toDailyMode(mode);
  const hasActiveDaily = dailyMode !== null && Boolean(data?.[dailyMode]);

  return (
    <>
      {children}
      {!isGameOver && (isUnlimited || hasActiveDaily) ? (
        <>
          <PokemonTypes />
          <PokemonSearch />
        </>
      ) : null}
    </>
  );
}

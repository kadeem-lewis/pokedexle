"use client";
import {
  Pokemon,
  classicPracticeSolutionAtom,
  dailyDataAtom,
  dateAtom,
  gameOverAtom,
  pokedexAtom,
  pokemonToGuessAtom,
  whosthatpokemonPracticeSolutionAtom,
} from "@/atoms/GameAtoms";
import { useAtomValue, useAtom, useSetAtom } from "jotai";
import { useHydrateAtoms } from "jotai/utils";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import PokemonTypes from "./PokemonTypes";
import PokemonSearch from "./PokemonSearch";
import { getLocalTimeZone, today } from "@internationalized/date";
import { useGameMode } from "@/hooks/useGameMode";
import { tryToDateString } from "@/helpers/Date";

type GameWrapperProps = {
  pokedex: Pokemon[];
  children: React.ReactNode;
};

export default function GameWrapper({ pokedex, children }: GameWrapperProps) {
  useHydrateAtoms([[pokedexAtom, pokedex]]);
  const { mode, isUnlimited } = useGameMode();
  const gameOver = useAtomValue(gameOverAtom);
  const [{ data }] = useAtom(dailyDataAtom);
  const [, setAtomDate] = useAtom(dateAtom);
  const setPokemonToGuess = useSetAtom(pokemonToGuessAtom);
  const classicPracticeSolution = useAtomValue(classicPracticeSolutionAtom);
  const whosthatpokemonPracticeSolution = useAtomValue(
    whosthatpokemonPracticeSolutionAtom,
  );

  const searchParams = useSearchParams();

  useEffect(() => {
    const paramDate = searchParams.get("date");
    const normalizedDate = paramDate ? tryToDateString(paramDate) : null;
    if (normalizedDate) {
      setAtomDate(normalizedDate);
    } else {
      setAtomDate(today(getLocalTimeZone()).toString());
    }
  }, [searchParams, setAtomDate]);

  useEffect(() => {
    // Setting daily values from fetched data
    const dailyClassicPokemon =
      pokedex.find((pokemon) => pokemon.id === data?.classicId) ?? null;
    const dailyWhosThatPokemon =
      pokedex.find((pokemon) => pokemon.id === data?.whosThatPokemonId) ?? null;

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
    let answer;
    if (searchParamAnswer && !isNaN(Number(searchParamAnswer))) {
      answer = pokedex.find(
        (pokemon) => pokemon.id === Number(searchParamAnswer),
      );
    }

    // Apply logic based on game mode and available data
    if (answer) {
      if (mode === "classicUnlimited") {
        initialStates.classicUnlimited = answer;
      } else if (mode === "whosthatpokemonUnlimited") {
        initialStates.whosthatpokemonUnlimited = answer;
      }
    } else {
      // If no answer from URL or local storage, assign random pokemon
      const randomPokemon = pokedex[Math.floor(Math.random() * pokedex.length)];
      if (mode === "classicUnlimited" && !initialStates.classicUnlimited) {
        initialStates.classicUnlimited = randomPokemon;
      }
      if (
        mode === "whosthatpokemonUnlimited" &&
        !initialStates.whosthatpokemonUnlimited
      ) {
        initialStates.whosthatpokemonUnlimited = randomPokemon;
      }
    }

    // Update state atom with these initialized values
    setPokemonToGuess((prev) => ({
      ...prev,
      ...initialStates,
    }));
  }, [
    data,
    pokedex,
    searchParams,
    mode,
    setPokemonToGuess,
    classicPracticeSolution,
    whosthatpokemonPracticeSolution,
  ]);

  return (
    <>
      {children}
      {!gameOver[mode] && (isUnlimited || data) ? (
        <>
          <PokemonTypes />
          <PokemonSearch />
        </>
      ) : null}
    </>
  );
}

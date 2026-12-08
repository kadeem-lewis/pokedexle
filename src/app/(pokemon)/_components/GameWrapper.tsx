"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAtom, useSetAtom } from "jotai";
import {
  dailyDataAtom,
  dateAtom,
  initUnlimitedGameAtom,
  pokemonToGuessAtom,
} from "@/atoms/GameAtoms";
import PokemonTypes from "./PokemonTypes";
import PokemonSearch from "./PokemonSearch";
import { isDailyMode, isUnlimitedMode, useGameMode } from "@/hooks/useGameMode";
import { getLocalDateString, isValidDateString } from "@/helpers/Date";
import { useGameState } from "@/hooks/useGameState";
import { pokemonMap } from "@/constants/pokedex";

type GameWrapperProps = {
  children: React.ReactNode;
};

export default function GameWrapper({ children }: GameWrapperProps) {
  const { mode, isUnlimited } = useGameMode();
  const { isGameOver } = useGameState();
  const [{ data }] = useAtom(dailyDataAtom);
  const [, setAtomDate] = useAtom(dateAtom);
  const setPokemonToGuess = useSetAtom(pokemonToGuessAtom);
  const initUnlimitedGame = useSetAtom(initUnlimitedGameAtom);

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

    setPokemonToGuess({
      classic: dailyClassicPokemon,
      whosthatpokemon: dailyWhosThatPokemon,
    });
  }, [data, setPokemonToGuess]);

  useEffect(() => {
    if (!isUnlimitedMode(mode)) return;

    const rawChallenge = searchParams.get("x");
    let challengeId: number | null = null;
    if (rawChallenge) {
      try {
        const decoded = decodeURIComponent(atob(rawChallenge));
        const id = Number(decoded);
        if (Number.isInteger(id) && pokemonMap.has(id)) {
          challengeId = id;
        }
      } catch {
        // Ignore malformed challenge query parameters
      }
    }

    initUnlimitedGame(mode, challengeId);
  }, [mode, searchParams, initUnlimitedGame]);

  const hasActiveDaily = isDailyMode(mode) && Boolean(data?.[mode]);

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

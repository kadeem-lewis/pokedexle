"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAtomValue, useSetAtom } from "jotai";
import { initUnlimitedGameAtom, solutionsByModeAtom } from "@/atoms/GameAtoms";
import PokemonTypes from "./PokemonTypes";
import PokemonSearch from "./PokemonSearch";
import { isDailyMode, isUnlimitedMode, useGameMode } from "@/hooks/useGameMode";
import { useGameState } from "@/hooks/useGameState";
import { pokemonMap } from "@/constants/pokedex";

type GameWrapperProps = {
  children: React.ReactNode;
};

export default function GameWrapper({ children }: GameWrapperProps) {
  const { mode, isUnlimited } = useGameMode();
  const { isGameOver } = useGameState();
  const solutions = useAtomValue(solutionsByModeAtom);
  const initUnlimitedGame = useSetAtom(initUnlimitedGameAtom);

  const searchParams = useSearchParams();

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

  // Daily solution comes from Dexie (via solutionsByModeAtom); null while loading or unavailable.
  const hasActiveDaily = isDailyMode(mode) && solutions[mode] !== null;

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

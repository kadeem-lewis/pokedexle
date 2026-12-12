"use client";
import { useAtomValue } from "jotai";
import { solutionsByModeAtom } from "@/atoms/GameAtoms";
import PokemonTypes from "./PokemonTypes";
import PokemonSearch from "./PokemonSearch";
import { isDailyMode, useGameMode } from "@/hooks/useGameMode";
import { useGameState } from "@/hooks/useGameState";

type GameWrapperProps = {
  children: React.ReactNode;
};

export default function GameWrapper({ children }: GameWrapperProps) {
  const { mode, isUnlimited } = useGameMode();
  const { isGameOver } = useGameState();
  const solutions = useAtomValue(solutionsByModeAtom);

  // Daily solution comes from Dexie (via solutionsByModeAtom); null while loading or unavailable.
  const hasActiveDaily = isDailyMode(mode) && solutions[mode] !== null;

  return (
    <div className="flex flex-col gap-2">
      {children}
      {!isGameOver && (isUnlimited || hasActiveDaily) ? (
        <div className="flex flex-col gap-0.5">
          <PokemonTypes />
          <PokemonSearch />
        </div>
      ) : null}
    </div>
  );
}

"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAtomValue, useSetAtom } from "jotai";
import { useGameState } from "@/hooks/useGameState";
import { classicUnlimitedAtom, initUnlimitedGameAtom } from "@/atoms/GameAtoms";
import { pokemonMap } from "@/constants/pokedex";
import Attempts from "@/app/(pokemon)/_components/Attempts";
import PokemonFeedback from "./PokemonFeedback";
import PokemonSearch from "@/app/(pokemon)/_components/PokemonSearch";
import PokemonTypes from "@/app/(pokemon)/_components/PokemonTypes";
import { GameOverDetails, GameOverResult } from "@/app/(pokemon)/_components/GameOver";

export default function UnlimitedGame() {
  const unlimited = useAtomValue(classicUnlimitedAtom);
  const { isGameOver } = useGameState();

  const initUnlimitedGame = useSetAtom(initUnlimitedGameAtom);

  const searchParams = useSearchParams();

  useEffect(() => {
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

    initUnlimitedGame("classicUnlimited", challengeId);
  }, [searchParams, initUnlimitedGame]);

  return unlimited?.solution !== null ? (
    <div className="flex flex-col gap-4">
      <Attempts attempts={unlimited.attempts} guessedItems={unlimited.guessedIds} />
      <GameOverResult correctAnswerId={unlimited.solution} />
      <PokemonFeedback correctAnswerId={unlimited.solution} />
      {!isGameOver && <PokemonSearch />}
      <PokemonTypes />
      <GameOverDetails />
    </div>
  ) : null;
}

"use client";
import { useEffect } from "react";
import { useSearch } from "@tanstack/react-router";
import { useAtomValue, useSetAtom } from "jotai";
import ImagePanel from "./ImagePanel";
import { whosthatpokemonUnlimitedAtom, initUnlimitedGameAtom } from "@/atoms/GameAtoms";
import { pokemonMap } from "@/constants/pokedex";
import { useGameState } from "@/hooks/useGameState";
import Attempts from "@/components/game/Attempts";
import PokemonSearch from "@/components/game/PokemonSearch";
import PokemonTypes from "@/components/game/PokemonTypes";
import { GameOverDetails, GameOverResult } from "@/components/game/GameOver";

export default function UnlimitedGame() {
  const unlimited = useAtomValue(whosthatpokemonUnlimitedAtom);
  const { isGameOver } = useGameState();

  const initUnlimitedGame = useSetAtom(initUnlimitedGameAtom);

  const { x: rawChallenge } = useSearch({
    from: "/_modes/whosthatpokemon/unlimited",
  });

  useEffect(() => {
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

    initUnlimitedGame("whosthatpokemonUnlimited", challengeId);
  }, [rawChallenge, initUnlimitedGame]);

  return unlimited && unlimited.solution !== null ? (
    <div className="flex flex-col gap-4">
      <Attempts attempts={unlimited.attempts} guessedItems={unlimited.guessedIds} />
      <GameOverResult correctAnswerId={unlimited.solution} showReveal={false} />
      <ImagePanel correctAnswerId={unlimited.solution} />
      {!isGameOver && <PokemonSearch />}
      <PokemonTypes />
      <GameOverDetails />
    </div>
  ) : null;
}

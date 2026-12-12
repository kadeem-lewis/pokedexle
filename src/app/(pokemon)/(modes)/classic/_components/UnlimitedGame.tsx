"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAtomValue, useSetAtom } from "jotai";
import { classicUnlimitedAtom, initUnlimitedGameAtom } from "@/atoms/GameAtoms";
import PokemonFeedback from "./PokemonFeedback";
import { pokemonMap } from "@/constants/pokedex";

export default function UnlimitedGame() {
  const { solution } = useAtomValue(classicUnlimitedAtom);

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

  return solution !== null ? (
    <PokemonFeedback correctAnswerId={solution} />
  ) : null;
}

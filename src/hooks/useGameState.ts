import { useAtomValue } from "jotai";
import { useGameMode } from "@/hooks/useGameMode";
import { solutionsByModeAtom, guessedItemsAtom } from "@/atoms/GameAtoms";
import { DEFAULT_ATTEMPTS } from "@/constants";

export function useGameState() {
  const { mode } = useGameMode();
  const guessedItems = useAtomValue(guessedItemsAtom)[mode];
  const pokemonToGuess = useAtomValue(solutionsByModeAtom)[mode];

  const hasWon =
    pokemonToGuess !== null && guessedItems.includes(pokemonToGuess);

  const isGameOver =
    pokemonToGuess !== null &&
    (hasWon || guessedItems.length >= DEFAULT_ATTEMPTS);

  return {
    isGameOver,
    hasWon,
  };
}

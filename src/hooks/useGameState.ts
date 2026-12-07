import { useAtomValue } from "jotai";
import { useGameMode } from "@/hooks/useGameMode";
import { pokemonToGuessAtom, guessedItemsAtom } from "@/atoms/GameAtoms";
import { defaultGuesses } from "@/constants";

export function useGameState() {
  const { mode } = useGameMode();
  const guessedItems = useAtomValue(guessedItemsAtom)[mode];
  const pokemonToGuess = useAtomValue(pokemonToGuessAtom)[mode];

  const hasWon =
    pokemonToGuess !== null &&
    guessedItems.some((item) => item.name === pokemonToGuess?.name);

  const isGameOver =
    pokemonToGuess !== null &&
    (hasWon || guessedItems.length >= defaultGuesses);

  return {
    isGameOver,
    hasWon,
  };
}

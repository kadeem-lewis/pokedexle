"use client";
import { TypeBadge } from "@/components/ui/TypeBadge";
import { useAtomValue } from "jotai";
import { guessedItemsAtom, solutionsByModeAtom } from "@/atoms/GameAtoms";
import { useGameMode } from "@/hooks/useGameMode";
import { getPokemon } from "@/constants/pokedex";

export const TYPES = [
  "normal",
  "fighting",
  "flying",
  "poison",
  "ground",
  "rock",
  "bug",
  "ghost",
  "steel",
  "fire",
  "water",
  "grass",
  "electric",
  "psychic",
  "ice",
  "dragon",
  "dark",
  "fairy",
] as const;

export type PokemonType = (typeof TYPES)[number] | "none";

export default function PokemonTypes() {
  const { mode } = useGameMode();
  const guessedItemsByMode = useAtomValue(guessedItemsAtom);
  const solutionsByMode = useAtomValue(solutionsByModeAtom);
  const guessedIds = mode ? guessedItemsByMode[mode] : [];
  const pokemonToGuessId = mode ? solutionsByMode[mode] : null;
  const pokemonToGuess = pokemonToGuessId !== null ? getPokemon(pokemonToGuessId) : null;
  const guessedItems = guessedIds.map(getPokemon);
  //if the type isnt in the correct answer but it was guess disable it
  //if the type is in the guessed items array and in the correct answer then highlight it

  const getTypeEffect = (type: PokemonType): "highlighted" | "disabled" | "default" => {
    if (guessedItems.length) {
      if (
        guessedItems.some(
          (item) => item.types.includes(type) && pokemonToGuess?.types.includes(type),
        )
      ) {
        return "highlighted";
      }
      if (
        guessedItems.some(
          (item) => item.types.includes(type) && !pokemonToGuess?.types.includes(type),
        )
      ) {
        return "disabled";
      }
    }
    return "default";
  };

  return (
    <div className="mt-4 grid grid-cols-6 gap-1">
      {TYPES.map((type) => (
        <TypeBadge
          key={type}
          type={type}
          className="col-span-1 text-base text-white md:text-lg"
          effect={getTypeEffect(type)}
        >
          {type}
        </TypeBadge>
      ))}
    </div>
  );
}

"use client";
import { Pokemon } from "@/atoms/GameAtoms";
import { useGameState } from "@/hooks/useGameState";
import Image from "next/image";
import {
  pokemonToGuessAtom,
  guessAtom,
  guessedItemsAtom,
} from "@/atoms/GameAtoms";
import { useAtomValue } from "jotai";
import GameOverContent from "@/app/(pokemon)/_components/content/GameOver";
import StatsRange from "./StatsRange";
import { TypeBadge } from "@/components/ui/TypeBadge";
import { PokemonType } from "@/app/(pokemon)/_components/PokemonTypes";
import {
  decimeterToImperial,
  hectogramToImperial,
} from "@/helpers/Conversions";
import { useGameMode } from "@/hooks/useGameMode";

type ImagePanelProps = {
  correctAnswer: Pokemon;
};

function blurIntensity(guesses: number) {
  switch (guesses) {
    case 1:
      return "blur-xs grayscale";
    case 2:
      return "blur-sm grayscale";
    case 3:
      return "blur grayscale";
    case 4:
      return "blur-md grayscale";
    case 5:
      return "blur-lg grayscale";
    case 6:
      return "blur-xl grayscale";
    default:
      return "";
  }
}

export default function ImagePanel({ correctAnswer }: ImagePanelProps) {
  const { mode } = useGameMode();
  const pokemonToGuess = useAtomValue(pokemonToGuessAtom)[mode] as Pokemon;
  const guesses = useAtomValue(guessAtom)[mode];
  const guessedItems = useAtomValue(guessedItemsAtom)[mode] as Pokemon[];
  const { isGameOver } = useGameState();

  return (
    <>
      <div
        className={`relative flex items-center justify-center ${
          !isGameOver ? blurIntensity(guesses) : ""
        }`}
      >
        <Image
          src={correctAnswer.sprite}
          height={400}
          width={400}
          priority={true}
          alt={
            isGameOver
              ? `${correctAnswer.name} sprite`
              : "Who's that pokemon sprite"
          }
        />
      </div>

      {!isGameOver && pokemonToGuess ? (
        <StatsRange
          key={pokemonToGuess.name}
          correctAnswer={pokemonToGuess}
          guessedItems={guessedItems}
        />
      ) : (
        <div className="space-y-2 text-center">
          <p className="text-4xl font-bold capitalize">{correctAnswer.name}</p>
          <span className="flex items-center justify-center gap-4">
            {correctAnswer.types
              .filter((type) => type !== "none")
              .map((type) => (
                <TypeBadge
                  type={type as PokemonType}
                  key={type}
                  className="px-2 text-base text-white md:text-lg"
                >
                  {type}
                </TypeBadge>
              ))}
          </span>
          <div className="my-4 flex justify-between text-2xl">
            <div className="space-x-2">
              <span>Gen:</span>
              <span>{correctAnswer.generation}</span>
            </div>
            <div className="space-x-2">
              <span>HT:</span>
              <span>{decimeterToImperial(correctAnswer.height)}</span>
            </div>
            <div className="space-x-2">
              <span>WT:</span>
              <span>{hectogramToImperial(correctAnswer.weight)}</span>
            </div>
          </div>
          <GameOverContent />
        </div>
      )}
    </>
  );
}

"use client";
import { useMemo } from "react";
import Image from "next/image";
import { useAtomValue } from "jotai";
import {
  guessedItemsAtom,
  Pokemon,
  pokemonToGuessAtom,
} from "@/atoms/GameAtoms";
import FeedbackRow from "./FeedbackRow";
import GameOverContent from "@/app/(pokemon)/_components/content/GameOver";
import { HEADINGS } from "@/constants";
import { useGameMode } from "@/hooks/useGameMode";
import { useGameState } from "@/hooks/useGameState";

type PokemonFeedbackProps = {
  correctAnswer: Pokemon;
};

export default function PokemonFeedback({
  correctAnswer,
}: PokemonFeedbackProps) {
  const { mode } = useGameMode();
  const pokemonToGuess = useAtomValue(pokemonToGuessAtom)[mode];
  const guessedItems = useAtomValue(guessedItemsAtom)[mode];
  const { isGameOver } = useGameState();

  const feedbackStatements = useMemo(() => {
    return guessedItems.map((guessedItem) => (
      <FeedbackRow
        guessedItem={guessedItem}
        key={guessedItem.name}
        correctItem={correctAnswer}
      />
    ));
  }, [guessedItems, correctAnswer]);
  return (
    <>
      {!isGameOver && (
        <div className="overflow-x-auto md:overflow-x-visible">
          <div className="grid w-[140%] grid-cols-6 justify-center gap-x-1 gap-y-2 capitalize md:-ml-[15%] md:w-[130%]">
            {guessedItems.length !== 0 &&
              HEADINGS.map((heading) => (
                <div
                  key={heading}
                  className="basis-1/6 text-center font-medium uppercase"
                >
                  {heading}
                </div>
              ))}
            {feedbackStatements}
          </div>
        </div>
      )}
      {isGameOver && pokemonToGuess && (
        <div autoFocus>
          <GameOverContent>
            <p>
              The secret answer was{" "}
              <span className="font-bold capitalize">
                {pokemonToGuess.name}
              </span>
            </p>
            <Image
              src={pokemonToGuess.sprite}
              height={400}
              width={400}
              priority={true}
              alt={`${pokemonToGuess.name} sprite`}
            />
          </GameOverContent>
        </div>
      )}
    </>
  );
}

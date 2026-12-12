"use client";
import { useMemo } from "react";
import Image from "next/image";
import { useAtomValue } from "jotai";
import { guessedItemsAtom, attemptsAtom } from "@/atoms/GameAtoms";
import FeedbackRow from "./FeedbackRow";
import GameOverContent from "@/app/(pokemon)/_components/content/GameOver";
import { HEADINGS } from "@/constants";
import { getPokemon } from "@/constants/pokedex";
import { useGameMode } from "@/hooks/useGameMode";
import { useGameState } from "@/hooks/useGameState";
import { Tile } from "@/components/ui/Tile";
import { defaultAttempts } from "@/constants";

type PokemonFeedbackProps = {
  correctAnswerId: number;
};

export default function PokemonFeedback({
  correctAnswerId,
}: PokemonFeedbackProps) {
  const { mode } = useGameMode();
  const guessedIds = useAtomValue(guessedItemsAtom)[mode];
  const attempts = useAtomValue(attemptsAtom)[mode];
  const { isGameOver } = useGameState();
  const correctPokemon = getPokemon(correctAnswerId);

  const feedbackStatements = useMemo(() => {
    return guessedIds.map((guessedId) => (
      <FeedbackRow
        guessedId={guessedId}
        key={guessedId}
        correctId={correctAnswerId}
      />
    ));
  }, [guessedIds, correctAnswerId]);
  return (
    <>
      {!isGameOver && (
        <div className="overflow-x-auto md:overflow-x-visible">
          <div className="grid w-[140%] grid-cols-6 justify-center gap-x-1 gap-y-2 capitalize md:-ml-[15%] md:w-[130%]">
            {HEADINGS.map((heading) => (
              <div
                key={heading}
                className="relative basis-1/6 text-center font-pokemon-ds font-medium uppercase before:absolute before:inset-0 before:my-auto before:h-3 before:rounded-md before:border before:border-border before:bg-border"
              >
                <span className="text-shadow relative">{heading}</span>
              </div>
            ))}
            {attempts === defaultAttempts
              ? Array.from({ length: HEADINGS.length }).map((_, index) => (
                  <Tile key={index} status="neutral">
                    <span className="font-semibold">???</span>
                  </Tile>
                ))
              : feedbackStatements}
          </div>
        </div>
      )}
      {isGameOver && (
        <div autoFocus>
          <GameOverContent>
            <p>
              The secret answer was{" "}
              <span className="font-bold capitalize">
                {correctPokemon.name}
              </span>
            </p>
            <Image
              src={correctPokemon.sprite}
              height={400}
              width={400}
              alt={`${correctPokemon.name} sprite`}
            />
          </GameOverContent>
        </div>
      )}
    </>
  );
}

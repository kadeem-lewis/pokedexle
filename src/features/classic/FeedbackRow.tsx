"use client";
import { Tile } from "@/components/ui/Tile";
import { getPokemon } from "@/constants/pokedex";
import { decimeterToImperial, hectogramToImperial } from "@/utils/Conversions";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/Tooltip";
import { checkTypeGuess, checkGuess } from "@/utils/Guess";

type FeedbackTileProps = {
  guessedId: number;
  correctId: number;
};
export default function FeedbackRow({ guessedId, correctId }: FeedbackTileProps) {
  //TODO: find a way to have the pokemon images scale to the size of the container so smaller characters arent barely visible
  const guessedItem = getPokemon(guessedId);
  const correctItem = getPokemon(correctId);

  return (
    <>
      <Tooltip>
        <TooltipTrigger>
          <Tile className="stripes">
            <img
              src={guessedItem.sprite}
              alt={`${guessedItem.name} sprite`}
              width={100}
              height={100}
              decoding="async"
              loading="lazy"
            />
          </Tile>
        </TooltipTrigger>
        <TooltipContent className="normal-case">{guessedItem.name}</TooltipContent>
      </Tooltip>
      <Tile
        status={checkGuess({ correct: correctItem.generation, guessed: guessedItem.generation })}
      >
        Gen {guessedItem.generation}
      </Tile>
      {guessedItem.types.map((type, index) => (
        <Tile
          key={type}
          status={checkTypeGuess({ guessed: guessedItem.types, correct: correctItem.types, index })}
        >
          {type}
        </Tile>
      ))}
      <Tile status={checkGuess({ correct: correctItem.color, guessed: guessedItem.color })}>
        {guessedItem.color}
      </Tile>
      <Tile
        status={checkGuess({
          correct: correctItem.evolutionStage,
          guessed: guessedItem.evolutionStage,
        })}
      >
        {guessedItem.evolutionStage}
      </Tile>
      <Tile status={checkGuess({ correct: correctItem.height, guessed: guessedItem.height })}>
        {decimeterToImperial(guessedItem.height)}
      </Tile>
      <Tile status={checkGuess({ correct: correctItem.weight, guessed: guessedItem.weight })}>
        {hectogramToImperial(guessedItem.weight)}
      </Tile>
    </>
  );
}

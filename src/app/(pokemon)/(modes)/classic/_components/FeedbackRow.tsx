"use client";
import type { JSX } from "react";
import Image from "next/image";
import { Tile } from "@/components/ui/Tile";
import { getPokemon } from "@/constants/pokedex";
import {
  decimeterToImperial,
  hectogramToImperial,
} from "@/helpers/Conversions";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/Tooltip";

type FeedbackTileProps = {
  guessedId: number;
  correctId: number;
};
export default function FeedbackRow({
  guessedId,
  correctId,
}: FeedbackTileProps) {
  //TODO: find a way to have the pokemon images scale to the size of the container so smaller characters arent barely visible
  const guessedItem = getPokemon(guessedId);
  const correctItem = getPokemon(correctId);

  function checkTypes(type: string): JSX.Element {
    if (correctItem.types.includes(type)) {
      return (
        <Tile status="correct" key={type}>
          {type}
        </Tile>
      );
    }
    return (
      <Tile status="incorrect" key={type}>
        {type}
      </Tile>
    );
  }

  return (
    <>
      {guessedItem.id === correctItem.id ? (
        <>
          <Tooltip>
            <TooltipTrigger>
              <Tile status="correct" className="stripes">
                <Image
                  src={guessedItem.sprite}
                  alt={`${guessedItem.name} sprite`}
                  width={100}
                  height={100}
                />
              </Tile>
              <TooltipContent>{guessedItem.name}</TooltipContent>
            </TooltipTrigger>
          </Tooltip>
          <Tile status="correct">Gen {correctItem.generation}</Tile>
          {correctItem.types.map((type) => (
            <Tile key={type} status="correct">
              {type}
            </Tile>
          ))}
          <Tile status="correct">
            {decimeterToImperial(guessedItem.height)}
          </Tile>
          <Tile status="correct">
            {hectogramToImperial(correctItem.weight)}
          </Tile>
        </>
      ) : (
        <>
          <Tooltip>
            <TooltipTrigger>
              <Tile className="stripes">
                <Image
                  src={guessedItem.sprite}
                  alt={`${guessedItem.name} sprite`}
                  width={100}
                  height={100}
                />
              </Tile>
              <TooltipContent>{guessedItem.name}</TooltipContent>
            </TooltipTrigger>
          </Tooltip>

          {guessedItem.generation === correctItem.generation ? (
            <Tile status="correct">Gen {correctItem.generation}</Tile>
          ) : (
            <Tile
              status="incorrect"
              difference={
                guessedItem.generation > correctItem.generation
                  ? "lower"
                  : "higher"
              }
            >
              Gen {guessedItem.generation}
            </Tile>
          )}
          {guessedItem.types.map((type) => checkTypes(type))}
          {guessedItem.height === correctItem.height ? (
            <Tile status="correct">
              {decimeterToImperial(correctItem.height)}
            </Tile>
          ) : (
            <Tile
              status="incorrect"
              difference={
                guessedItem.height > correctItem.height ? "lower" : "higher"
              }
            >
              {decimeterToImperial(guessedItem.height)}
            </Tile>
          )}
          {guessedItem.weight === correctItem.weight ? (
            <Tile status="correct">
              {hectogramToImperial(correctItem.weight)}
            </Tile>
          ) : (
            <Tile
              status="incorrect"
              difference={
                guessedItem.weight > correctItem.weight ? "lower" : "higher"
              }
            >
              {hectogramToImperial(guessedItem.weight)}
            </Tile>
          )}
        </>
      )}
    </>
  );
}

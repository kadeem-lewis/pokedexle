"use client";
import { useAtomValue } from "jotai";
import { Button, TooltipTrigger } from "react-aria-components";
import Tooltip from "@/components/ui/Tooltip";
import { attemptsAtom, guessedItemsAtom } from "@/atoms/GameAtoms";
import { defaultAttempts } from "@/constants";
import PokemonCard from "@/components/ui/PokemonCard";
import Image from "next/image";
import { useGameMode } from "@/hooks/useGameMode";
import { getPokemon } from "@/constants/pokedex";

export default function Attempts() {
  const { mode } = useGameMode();
  const attempts = useAtomValue(attemptsAtom)[mode];
  const guessedItems = useAtomValue(guessedItemsAtom)[mode];

  //TODO: make pokeball icon focusable so I don't have to wrap it in a button
  return (
    <div className="my-4 flex flex-row justify-end gap-0.5">
      {[...Array(defaultAttempts)].map((value, index) => {
        const guessedId = guessedItems[defaultAttempts - 1 - index];
        return (
          <TooltipTrigger key={index} delay={0}>
            <Button>
              <Image
                width={24}
                height={24}
                src="./svgs/pokeball.svg"
                alt="Pokeball Icon"
                className={index + 1 > attempts ? "grayscale" : ""}
              />
            </Button>
            {(mode === "whosthatpokemon" ||
              mode === "whosthatpokemonUnlimited") &&
              guessedId !== undefined && (
                <Tooltip className="bg-primary">
                  <PokemonCard pokemon={getPokemon(guessedId)} />
                </Tooltip>
              )}
          </TooltipTrigger>
        );
      })}
    </div>
  );
}

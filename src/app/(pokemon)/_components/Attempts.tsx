"use client";
import { useAtomValue } from "jotai";
import { attemptsAtom, guessedItemsAtom } from "@/atoms/GameAtoms";
import { DEFAULT_ATTEMPTS } from "@/constants";
import PokemonCard from "@/components/ui/PokemonCard";
import Image from "next/image";
import { useGameMode } from "@/hooks/useGameMode";
import { getPokemon } from "@/constants/pokedex";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/HoverCard";

export default function Attempts() {
  const { mode } = useGameMode();
  const attempts = useAtomValue(attemptsAtom)[mode];
  const guessedItems = useAtomValue(guessedItemsAtom)[mode];

  return (
    <div className="flex flex-row justify-end gap-0.5">
      {[...Array(DEFAULT_ATTEMPTS)].map((value, index) => {
        const guessedId = guessedItems[DEFAULT_ATTEMPTS - 1 - index];
        return (
          <HoverCard key={index}>
            <HoverCardTrigger delay={100}>
              <Image
                width={24}
                height={24}
                src="/svgs/pokeball.svg"
                alt="Pokeball Icon"
                className={index + 1 > attempts ? "grayscale" : ""}
              />
            </HoverCardTrigger>
            {(mode === "whosthatpokemon" ||
              mode === "whosthatpokemonUnlimited") &&
              guessedId !== undefined && (
                <HoverCardContent className="bg-primary">
                  <PokemonCard pokemon={getPokemon(guessedId)} />
                </HoverCardContent>
              )}
          </HoverCard>
        );
      })}
    </div>
  );
}

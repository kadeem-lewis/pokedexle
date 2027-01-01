"use client";
import { DEFAULT_ATTEMPTS } from "@/constants";
import PokemonCard from "@/components/ui/PokemonCard";
import { useGameMode } from "@/hooks/useGameMode";
import { getPokemon } from "@/constants/pokedex";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/HoverCard";

type AttemptsProps = {
  attempts?: number;
  guessedItems?: number[];
};

export default function Attempts({ attempts, guessedItems }: AttemptsProps) {
  const { mode } = useGameMode();

  return (
    <div className="flex flex-row justify-end gap-0.5">
      {[...Array(DEFAULT_ATTEMPTS)].map((_, index) => {
        const guessedId = guessedItems?.[DEFAULT_ATTEMPTS - 1 - index];
        return (
          <HoverCard key={index}>
            <HoverCardTrigger delay={100}>
              <img
                width={24}
                height={24}
                src="/svgs/pokeball.svg"
                alt="Pokeball Icon"
                decoding="async"
                className={attempts !== undefined && index + 1 > attempts ? "grayscale" : ""}
              />
            </HoverCardTrigger>
            {(mode === "whosthatpokemon" || mode === "whosthatpokemonUnlimited") &&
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

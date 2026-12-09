"use client";
import { useState } from "react";
import { useAtomValue } from "jotai";
import { useGameState } from "@/hooks/useGameState";
import { guessedItemsAtom, solutionsByModeAtom } from "@/atoms/GameAtoms";
import { classicDailyAtom, whosthatpokemonDailyAtom } from "@/atoms/DailyAtoms";
import { Button } from "@/components/ui/Button";
import { defaultAttempts } from "@/constants";
import { getPokemon } from "@/constants/pokedex";
import { Icon } from "@/components/Icon";
import { isDailyMode, useGameMode } from "@/hooks/useGameMode";
import { usePathname } from "next/navigation";

const emojis: { [key: string]: string } = {
  incorrect: "🟥",
  correct: "🟩",
  lower: "🔽",
  higher: "🔼",
};

export default function Share() {
  const { mode, isUnlimited } = useGameMode();
  const correctAnswerId = useAtomValue(solutionsByModeAtom)[mode];
  const guesses = useAtomValue(guessedItemsAtom)[mode];
  // Puzzle day number for the share text (e.g. "Pokedexle classic 51"), from Dexie.
  const dailyByMode = {
    classic: useAtomValue(classicDailyAtom),
    whosthatpokemon: useAtomValue(whosthatpokemonDailyAtom),
  };
  const dailyDay = isDailyMode(mode)
    ? dailyByMode[mode]?.puzzle.day
    : undefined;
  const [isCopied, setIsCopied] = useState(false);
  const { isGameOver, hasWon } = useGameState();

  const comparePokemonValue = (
    correctValue: number,
    guessedValue: number,
  ): string => {
    if (guessedValue === correctValue) return emojis["correct"];
    return guessedValue < correctValue ? emojis["higher"] : emojis["lower"];
  };

  const comparePokemonTypes = (
    correctTypes: string[],
    guessedTypes: string[],
  ): string[] => {
    return guessedTypes.map((type) =>
      correctTypes.includes(type) ? emojis["correct"] : emojis["incorrect"],
    );
  };

  const encodeAnswer = (answerId: number | null): string => {
    if (answerId === null) return "";
    return encodeURIComponent(btoa(String(answerId)));
  };

  const createEmojiGrid = (): string => {
    if (correctAnswerId === null) return ""; // Handle null value for correctAnswerId
    const correctAnswer = getPokemon(correctAnswerId);

    return guesses
      .map((guessId) => {
        const guess = getPokemon(guessId);
        const generationEmoji = comparePokemonValue(
          correctAnswer.generation,
          guess.generation,
        );
        const weightEmoji = comparePokemonValue(
          correctAnswer.weight,
          guess.weight,
        );
        const heightEmoji = comparePokemonValue(
          correctAnswer.height,
          guess.height,
        );
        const typesEmoji = comparePokemonTypes(
          correctAnswer.types,
          guess.types,
        ).join("");
        return `${generationEmoji} ${typesEmoji} ${heightEmoji} ${weightEmoji}`;
      })
      .join("\n");
  };

  const gamePath = window.location.origin + usePathname();

  const location = isUnlimited
    ? `${gamePath}?x=${encodeAnswer(correctAnswerId)}`
    : gamePath;

  const handleShareClick = async (): Promise<void> => {
    const grid = createEmojiGrid();
    const daySuffix = dailyDay !== undefined ? ` ${dailyDay}` : "";
    //! Shows X/6 if answer is guessed on 6th try
    const textToCopy = `
Pokedexle ${mode}${daySuffix} ${
      hasWon ? `${guesses.length}/${defaultAttempts}` : `X/${defaultAttempts}`
    }
${grid}
${location}
    `;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (error) {
      alert("Failed to copy grid: " + error);
    }
  };

  // If the game is not over or if correctAnswerId is null, we won't render the Share button.
  if (!isGameOver || correctAnswerId === null) {
    return null;
  }

  return (
    <Button onClick={handleShareClick} variant="flat" className="flex gap-2">
      {!isCopied ? (
        <>
          <Icon name="heroicons-share-solid" className="size-5" />
          Share
        </>
      ) : (
        <>
          <Icon name="pixelarticons-check" className="size-5" />
          Copied
        </>
      )}
    </Button>
  );
}

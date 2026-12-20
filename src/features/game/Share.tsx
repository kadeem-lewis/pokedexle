"use client";
import { useState } from "react";
import { useLocation } from "@tanstack/react-router";

import { useAtomValue } from "jotai";
import { Share2, ClipboardCheck } from "lucide-react";

import { useGameState } from "@/hooks/useGameState";
import {
  guessedItemsAtom,
  type Pokemon,
  solutionsByModeAtom,
  attemptsAtom,
} from "@/atoms/GameAtoms";
import { classicDailyAtom, whosthatpokemonDailyAtom } from "@/atoms/DailyAtoms";
import { Button } from "@/components/ui/Button";
import { DEFAULT_ATTEMPTS } from "@/constants";
import { getPokemon } from "@/constants/pokedex";
import { isDailyMode, useGameMode } from "@/hooks/useGameMode";
import { checkGuess, checkTypeGuess } from "@/helpers/Guess";

const EMOJIS: { [key: string]: string } = {
  unused: "⬜",
  incorrect: "🟥",
  correct: "🟩",
  lower: "🔽",
  higher: "🔼",
};

function createClassicEmojiGrid({ correct, guessed }: { correct: Pokemon; guessed: Pokemon }) {
  return [
    EMOJIS[
      checkGuess({
        correct: correct.generation,
        guessed: guessed.generation,
      })
    ],
    EMOJIS[
      checkTypeGuess({
        correct: correct.types,
        guessed: guessed.types,
        index: 0,
      })
    ],
    EMOJIS[
      checkTypeGuess({
        correct: correct.types,
        guessed: guessed.types,
        index: 1,
      })
    ],
    EMOJIS[
      checkGuess({
        correct: correct.height,
        guessed: guessed.height,
      })
    ],
    EMOJIS[
      checkGuess({
        correct: correct.weight,
        guessed: guessed.weight,
      })
    ],
  ].join("");
}

function createWhosthatpokemonEmojiGrid({
  correct,
  guessedItems,
  attempts,
}: {
  correct: Pokemon;
  guessedItems: Pokemon[];
  attempts: number;
}) {
  const filledGrid = guessedItems.map(
    (guessed) =>
      EMOJIS[
        checkGuess({
          correct: correct.id,
          guessed: guessed.id,
        })
      ],
  );

  const emptyGrid = Array.from({ length: attempts }).fill(EMOJIS["unused"]);
  return [...filledGrid, ...emptyGrid].join("");
}

const encodeAnswer = (answerId: number | null): string => {
  if (answerId === null) return "";
  return encodeURIComponent(btoa(String(answerId)));
};

export default function Share() {
  const { mode, isUnlimited } = useGameMode();
  const solutionsByMode = useAtomValue(solutionsByModeAtom);
  const guessedItemsByMode = useAtomValue(guessedItemsAtom);
  const attemptsByMode = useAtomValue(attemptsAtom);
  const correctAnswerId = mode ? solutionsByMode[mode] : null;
  const guesses = mode ? guessedItemsByMode[mode] : [];
  const attempts = mode ? attemptsByMode[mode] : DEFAULT_ATTEMPTS;
  // Puzzle day number for the share text (e.g. "Pokedexle classic 51"), from Dexie.
  const dailyByMode = {
    classic: useAtomValue(classicDailyAtom),
    whosthatpokemon: useAtomValue(whosthatpokemonDailyAtom),
  };
  const dailyDay = isDailyMode(mode) ? dailyByMode[mode]?.puzzle.day : undefined;
  const pathname = useLocation({ select: (l) => l.pathname });
  const [isCopied, setIsCopied] = useState(false);
  const { isGameOver, hasWon } = useGameState();

  // If the game is not over or if correctAnswerId is null, we won't render the Share button.
  if (!isGameOver || correctAnswerId === null) {
    return null;
  }

  function createEmojiGrid({
    correct,
    guessedItems,
    attempts,
  }: {
    correct: Pokemon;
    guessedItems: Pokemon[];
    attempts: number;
  }) {
    if (mode === "classic" || mode === "classicUnlimited") {
      return guessedItems
        .map((guessed) => createClassicEmojiGrid({ correct, guessed: guessed }))
        .join("\n");
    } else if (mode === "whosthatpokemon" || mode === "whosthatpokemonUnlimited") {
      return createWhosthatpokemonEmojiGrid({ correct, guessedItems, attempts });
    }
  }

  const handleShareClick = async (): Promise<void> => {
    const gamePath = window.location.origin + pathname;
    const location = isUnlimited ? `${gamePath}?x=${encodeAnswer(correctAnswerId)}` : gamePath;
    const correctAnswer = getPokemon(correctAnswerId)!;
    const guessedItems = guesses.map((guess) => getPokemon(guess));
    const grid = createEmojiGrid({
      correct: correctAnswer,
      guessedItems,
      attempts,
    });
    const daySuffix = dailyDay !== undefined ? ` ${dailyDay}` : "";
    const headerText = `Pokedexle ${mode}${daySuffix} ${
      hasWon ? `${guesses.length}/${DEFAULT_ATTEMPTS}` : `X/${DEFAULT_ATTEMPTS}`
    }`;
    const textToCopy = [headerText, grid, location].join("\n");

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

  return (
    <Button onClick={handleShareClick} variant="flat" className="flex gap-2">
      {!isCopied ? (
        <>
          <Share2 className="size-5" />
          Share
        </>
      ) : (
        <>
          <ClipboardCheck className="size-5" />
          Copied
        </>
      )}
    </Button>
  );
}

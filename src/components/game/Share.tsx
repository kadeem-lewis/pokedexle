"use client";
import { useLocation } from "@tanstack/react-router";
import { useAtomValue } from "jotai";
import { Share as ShareIcon, ClipboardCheck, Copy } from "lucide-react";

import { useGameState } from "@/hooks/useGameState";
import {
  guessedItemsAtom,
  type Pokemon,
  solutionsByModeAtom,
  attemptsAtom,
} from "@/atoms/GameAtoms";
import { classicDailyAtom, whosthatpokemonDailyAtom } from "@/atoms/DailyAtoms";
import { Button, buttonVariants } from "@/components/ui/Button";
import type { GameMode } from "@/hooks/useGameMode";
import { DEFAULT_ATTEMPTS } from "@/constants";
import { getPokemon } from "@/constants/pokedex";
import { isDailyMode, useGameMode } from "@/hooks/useGameMode";
import { checkGuess, checkTypeGuess } from "@/utils/Guess";
import { useClipboard } from "@/hooks/common/useClipboard";
import { useWebShare } from "@/hooks/common/useWebShare";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Bluesky, X, Whatsapp } from "@/components/icons";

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
        correct: correct.color,
        guessed: guessed.color,
      })
    ],
    EMOJIS[
      checkGuess({
        correct: correct.evolutionStage,
        guessed: guessed.evolutionStage,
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
          correct: String(correct.id),
          guessed: String(guessed.id),
        })
      ],
  );

  const emptyGrid = Array.from({ length: attempts }).fill(EMOJIS["unused"]);
  return [...filledGrid, ...emptyGrid].join("");
}

function createEmojiGrid({
  correct,
  guessedItems,
  attempts,
  mode,
}: {
  correct: Pokemon;
  guessedItems: Pokemon[];
  attempts: number;
  mode: GameMode | null;
}) {
  if (mode === "classic" || mode === "classicUnlimited") {
    return guessedItems
      .map((guessed) => createClassicEmojiGrid({ correct, guessed: guessed }))
      .join("\n");
  } else if (mode === "whosthatpokemon" || mode === "whosthatpokemonUnlimited") {
    return createWhosthatpokemonEmojiGrid({ correct, guessedItems, attempts });
  }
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
  const currentAttempts = mode ? attemptsByMode[mode] : DEFAULT_ATTEMPTS;
  // Puzzle day number for the share text (e.g. "Pokedexle classic 51"), from Dexie.
  const dailyByMode = {
    classic: useAtomValue(classicDailyAtom),
    whosthatpokemon: useAtomValue(whosthatpokemonDailyAtom),
  };
  const dailyDay = isDailyMode(mode) ? dailyByMode[mode]?.puzzle.day : undefined;
  const pathname = useLocation({ select: (l) => l.pathname });
  const { isGameOver, hasWon } = useGameState();

  const { copy, copied } = useClipboard();
  const { isSupported, share } = useWebShare();
  // If the game is not over or if correctAnswerId is null, we won't render the Share button.
  if (!isGameOver || correctAnswerId === null) {
    return null;
  }

  const gamePath = window.location.origin + pathname;
  const location = isUnlimited ? `${gamePath}?x=${encodeAnswer(correctAnswerId)}` : gamePath;

  const shareText = () => {
    const correctAnswer = getPokemon(correctAnswerId)!;
    const guessedItems = guesses.map((guess) => getPokemon(guess));
    const grid = createEmojiGrid({
      correct: correctAnswer,
      guessedItems,
      attempts: currentAttempts,
      mode,
    });
    const daySuffix = dailyDay !== undefined ? ` ${dailyDay}` : "";
    const headerText = `Pokedexle ${mode}${daySuffix} ${
      hasWon ? `${guesses.length}/${DEFAULT_ATTEMPTS}` : `X/${DEFAULT_ATTEMPTS}`
    }`;
    const textToCopy = [headerText, grid, location].join("\n");

    return textToCopy;
  };

  function handleShare() {
    share({ title: "Pokedexle", text: shareText(), url: location });
  }

  return (
    <Card className="w-full bg-panel">
      <CardHeader>
        <CardTitle>
          <p className="text-center font-pokemon-ds text-2xl font-semibold uppercase">
            Share Your Result
          </p>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-center gap-4 text-xl">
            <Button onClick={() => copy(shareText())} variant="flat" className="flex gap-2">
              {!copied ? (
                <>
                  <Copy className="size-5" />
                  Copy
                </>
              ) : (
                <>
                  <ClipboardCheck className="size-5" />
                  Copied
                </>
              )}
            </Button>
            {isSupported ? (
              <Button onClick={handleShare} variant="flat" className="flex gap-2">
                <ShareIcon />
                Share
              </Button>
            ) : null}
          </div>
          <div className="flex justify-center gap-2">
            <a
              href={`https://bsky.app/intent/compose?text=${encodeURIComponent(shareText())}`}
              target="_blank"
              className={buttonVariants({ variant: "flat" })}
              aria-label="Share to Bluesky"
            >
              <Bluesky className="size-6" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText())}`}
              target="_blank"
              className={buttonVariants({ variant: "flat" })}
              aria-label="Share to Twitter"
            >
              <X className="size-6" />
            </a>
            <a
              href={`whatsapp://send?&text=${encodeURIComponent(shareText())}`}
              target="_blank"
              className={buttonVariants({ variant: "flat" })}
              aria-label="Share to WhatsApp"
            >
              <Whatsapp className="size-6" />
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

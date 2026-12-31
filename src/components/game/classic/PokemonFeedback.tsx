"use client";
import { useAtomValue } from "jotai";
import { guessedItemsAtom, attemptsAtom } from "@/atoms/GameAtoms";
import FeedbackRow from "./FeedbackRow";
import { HEADINGS_MAP } from "@/constants";
import { useGameMode } from "@/hooks/useGameMode";
import { Tile } from "@/components/ui/Tile";
import { DEFAULT_ATTEMPTS } from "@/constants";
import { ChevronRight, ChevronLeft } from "@/components/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/Tooltip";

type PokemonFeedbackProps = {
  correctAnswerId: number;
};

export default function PokemonFeedback({ correctAnswerId }: PokemonFeedbackProps) {
  const { mode } = useGameMode();
  const guessedItemsByMode = useAtomValue(guessedItemsAtom);
  const attemptsByMode = useAtomValue(attemptsAtom);
  const guessedIds = mode ? guessedItemsByMode[mode] : [];
  const attempts = mode ? attemptsByMode[mode] : DEFAULT_ATTEMPTS;

  const feedbackStatements = guessedIds.map((guessedId) => (
    <FeedbackRow guessedId={guessedId} key={guessedId} correctId={correctAnswerId} />
  ));
  return (
    <>
      <div className="overflow-x-auto md:overflow-x-visible">
        <div className="grid w-[160%] grid-cols-8 justify-center gap-x-1 gap-y-2 capitalize md:-ml-[30%]">
          {Object.entries(HEADINGS_MAP).map(([heading, desc]) => (
            <Tooltip key={heading}>
              <TooltipTrigger>
                <div className="relative basis-1/8 text-center font-pokemon-ds font-medium uppercase before:absolute before:inset-0 before:my-auto before:h-3 before:rounded-md before:border before:border-border before:bg-border">
                  <span className="text-shadow relative">{heading}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>{desc}</TooltipContent>
            </Tooltip>
          ))}
          {attempts === DEFAULT_ATTEMPTS
            ? Array.from({ length: Object.keys(HEADINGS_MAP).length }).map((_, index) => (
                <Tile key={index} status="neutral">
                  <span className="font-semibold">???</span>
                </Tile>
              ))
            : feedbackStatements}
        </div>
      </div>
      <small className="flex items-center justify-center gap-1 text-sm font-semibold text-muted-foreground md:hidden">
        <ChevronLeft className="size-5" />
        Scroll horizontally to see more
        <ChevronRight className="size-5" />
      </small>
    </>
  );
}

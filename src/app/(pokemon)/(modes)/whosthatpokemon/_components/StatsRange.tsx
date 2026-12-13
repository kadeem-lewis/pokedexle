"use client";
import { getPokemon } from "@/constants/pokedex";
import {
  decimeterToImperial,
  hectogramToImperial,
} from "@/helpers/Conversions";

export type StatRange = {
  min: number;
  max: number;
};

/**
 * Computes the narrowed [min, max] range for a numeric stat given previous
 * guessed values and the target answer's stat value.
 */
export function computeStatRange(
  guessedValues: number[],
  targetValue: number,
): StatRange {
  let min = -Infinity;
  let max = Infinity;

  for (const value of guessedValues) {
    if (value === targetValue) {
      return { min: targetValue, max: targetValue };
    }
    if (value < max && value > targetValue) {
      max = value;
    }
    if (value > min && value < targetValue) {
      min = value;
    }
  }

  return { min, max };
}

/**
 * Formats a computed StatRange into a user-facing string using an optional
 * value formatter.
 */
export function formatStatRange(
  range: StatRange,
  formatValue: (value: number) => string = String,
): string {
  const { min, max } = range;

  if (min === -Infinity && max === Infinity) {
    return "???";
  }
  if (min === -Infinity) {
    return `??? - ${formatValue(max)}`;
  }
  if (max === Infinity) {
    return `${formatValue(min)} - ???`;
  }
  if (min === max) {
    return formatValue(min);
  }
  return `${formatValue(min)} - ${formatValue(max)}`;
}

export default function StatsRange({
  correctAnswerId,
  guessedIds,
}: {
  correctAnswerId: number;
  guessedIds: number[];
}) {
  const correctAnswer = getPokemon(correctAnswerId);
  const guessedItems = guessedIds.map(getPokemon);

  const generationRange = computeStatRange(
    guessedItems.map((item) => item.generation),
    correctAnswer.generation,
  );
  const heightRange = computeStatRange(
    guessedItems.map((item) => item.height),
    correctAnswer.height,
  );
  const weightRange = computeStatRange(
    guessedItems.map((item) => item.weight),
    correctAnswer.weight,
  );

  return (
    <div className="my-4 flex flex-wrap justify-between gap-3 text-center font-pokemon-ds text-2xl">
      <div className="grow space-x-2">
        <span className="font-semibold">Gen:</span>
        <span>{formatStatRange(generationRange)}</span>
      </div>
      <div className="grow space-x-2">
        <span className="font-semibold">HT:</span>
        <span>{formatStatRange(heightRange, decimeterToImperial)}</span>
      </div>
      <div className="grow space-x-2">
        <span className="font-semibold">WT:</span>
        <span>{formatStatRange(weightRange, hectogramToImperial)}</span>
      </div>
    </div>
  );
}

type Guess = { correct: number; guessed: number } | { correct: string; guessed: string };
type GuessResult = "correct" | "incorrect" | "higher" | "lower" | "partial";

export function checkGuess({ correct, guessed }: Guess): GuessResult {
  if (correct === guessed) return "correct";

  if (typeof guessed === "number" && typeof correct === "number") {
    return correct > guessed ? "higher" : "lower";
  }

  return "incorrect";
}

export function checkTypeGuess({
  guessed,
  correct,
  index,
}: {
  guessed: string[];
  correct: string[];
  index: number;
}) {
  if (guessed[index] === correct[index]) return "correct";
  if (correct.includes(guessed[index])) return "partial";
  return "incorrect";
}

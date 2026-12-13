import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { DEFAULT_ATTEMPTS } from "@/constants";
import { pokemonIds } from "@/constants/pokedex";
import { GameMode, isUnlimitedMode } from "@/hooks/useGameMode";
import { recordDailyGuess } from "@/db/dailyService";
import { classicDailyAtom, whosthatpokemonDailyAtom } from "./DailyAtoms";
import { submitDailyStatsAtom } from "./DailyStatsAtoms";
import { recordStreakCompletionAtom } from "./StatsAtoms";

export type Pokemon = {
  id: number;
  name: string;
  types: string[];
  height: number;
  weight: number;
  generation: number;
  sprite: string;
};

export type FixedGuessArray = [number, number, number, number, number, number];

type UnlimitedStorage = {
  solution: number | null;
  guessedIds: number[];
  attempts: number;
};

export const classicUnlimitedAtom = atomWithStorage<UnlimitedStorage>(
  "classic_unlimited",
  {
    solution: null,
    guessedIds: [],
    attempts: DEFAULT_ATTEMPTS,
  },
  undefined,
  {
    getOnInit: true,
  },
);
classicUnlimitedAtom.debugLabel = "classicUnlimitedAtom";

export const whosthatpokemonUnlimitedAtom = atomWithStorage<UnlimitedStorage>(
  "whosthatpokemon_unlimited",
  {
    solution: null,
    guessedIds: [],
    attempts: DEFAULT_ATTEMPTS,
  },
  undefined,
  {
    getOnInit: true,
  },
);
whosthatpokemonUnlimitedAtom.debugLabel = "whosthatpokemonUnlimitedAtom";

// Read-only derived views indexed by GameMode so UI components read directly from persisted storage
export const guessedItemsAtom = atom((get) => ({
  classic: get(classicDailyAtom)?.progress?.guessedIds ?? [],
  classicUnlimited: get(classicUnlimitedAtom).guessedIds,
  whosthatpokemon: get(whosthatpokemonDailyAtom)?.progress?.guessedIds ?? [],
  whosthatpokemonUnlimited: get(whosthatpokemonUnlimitedAtom).guessedIds,
}));
guessedItemsAtom.debugLabel = "guessedItemsAtom";

export const attemptsAtom = atom((get) => ({
  classic: get(classicDailyAtom)?.progress?.attempts ?? DEFAULT_ATTEMPTS,
  classicUnlimited: get(classicUnlimitedAtom).attempts ?? DEFAULT_ATTEMPTS,
  whosthatpokemon:
    get(whosthatpokemonDailyAtom)?.progress?.attempts ?? DEFAULT_ATTEMPTS,
  whosthatpokemonUnlimited:
    get(whosthatpokemonUnlimitedAtom).attempts ?? DEFAULT_ATTEMPTS,
}));
attemptsAtom.debugLabel = "attemptsAtom";

export const solutionsByModeAtom = atom((get) => ({
  classic: get(classicDailyAtom)?.puzzle.pokemonId ?? null,
  whosthatpokemon: get(whosthatpokemonDailyAtom)?.puzzle.pokemonId ?? null,
  classicUnlimited: get(classicUnlimitedAtom).solution,
  whosthatpokemonUnlimited: get(whosthatpokemonUnlimitedAtom).solution,
}));
solutionsByModeAtom.debugLabel = "solutionsByModeAtom";

const unlimitedAtomsByMode = {
  classicUnlimited: classicUnlimitedAtom,
  whosthatpokemonUnlimited: whosthatpokemonUnlimitedAtom,
} as const;

export const dailyAtomsByMode = {
  classic: classicDailyAtom,
  whosthatpokemon: whosthatpokemonDailyAtom,
} as const;

export type UnlimitedMode = keyof typeof unlimitedAtomsByMode;

// Initializes an unlimited round from a ?x= shared challenge or picks a random Pokemon if none is persisted
export const initUnlimitedGameAtom = atom(
  null,
  (_get, set, mode: UnlimitedMode, challengeId: number | null) => {
    set(unlimitedAtomsByMode[mode], (prev) => {
      if (challengeId !== null) {
        if (prev.solution === challengeId) return prev;
        return {
          solution: challengeId,
          guessedIds: [],
          attempts: DEFAULT_ATTEMPTS,
        };
      }
      if (prev.solution !== null) return prev;
      const randomPokemonId =
        pokemonIds[Math.floor(Math.random() * pokemonIds.length)];
      return {
        solution: randomPokemonId,
        guessedIds: [],
        attempts: DEFAULT_ATTEMPTS,
      };
    });
  },
);
initUnlimitedGameAtom.debugLabel = "initUnlimitedGameAtom";

//?maybe use enum for types or some other typescript feature
//! the mode that is the default is unable to save localStorage stats on reset

//derived writable atom that is attempting to reset all values back to their defaults
export const newGameAtom = atom(null, (_get, set, mode: GameMode) => {
  if (!isUnlimitedMode(mode)) return;

  // Create a new Pokemon to guess.
  const newPokemonToGuess =
    pokemonIds[Math.floor(Math.random() * pokemonIds.length)];

  set(unlimitedAtomsByMode[mode], {
    solution: newPokemonToGuess,
    guessedIds: [],
    attempts: DEFAULT_ATTEMPTS,
  });
});
newGameAtom.debugLabel = "newGameAtom";

//derived writable atom that adds the value passed into the guessed item array
//! This atom has too many responsibilities. It should be broken up into smaller atoms
export const addGuessedItemAtom = atom(
  null,
  async (get, set, newItemId: number, mode: GameMode) => {
    if (isUnlimitedMode(mode)) {
      const isWrongGuess = newItemId !== get(solutionsByModeAtom)[mode];
      set(unlimitedAtomsByMode[mode], (prev) => ({
        ...prev,
        guessedIds: [...prev.guessedIds, newItemId],
        attempts: isWrongGuess
          ? (prev.attempts ?? DEFAULT_ATTEMPTS) - 1
          : (prev.attempts ?? DEFAULT_ATTEMPTS),
      }));
      return;
    }

    // Daily: write to Dexie; the daily atom re-emits via liveQuery, so no `set` is needed.
    // Using the shown puzzle's date means archive days will work here unchanged.
    const puzzle = get(dailyAtomsByMode[mode])?.puzzle;
    if (!puzzle) return;
    try {
      const result = await recordDailyGuess({
        mode,
        date: puzzle.date,
        guessedId: newItemId,
      });
      if (result.completedNow && result.entry) {
        set(recordStreakCompletionAtom, result.entry);
        await set(submitDailyStatsAtom, result.entry);
      }
    } catch (error) {
      console.error("Failed to record daily guess", error);
    }
  },
);
addGuessedItemAtom.debugLabel = "addGuessedItemAtom";

//TODO: Localstorage stat to track if it's the first time the user is playing the game
//! The way framed does stats is it saves guesses as an array and it increments the value in the array correspondent to the guess. makes it easy to add into a chart
// The other values can just be incremented. If the user loses then reset streak and if they win increment streak. If streak is greater than max streak then set max streak to streak

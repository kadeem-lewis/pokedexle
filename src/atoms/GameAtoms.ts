import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { atomWithQuery } from "jotai-tanstack-query";
import type { Daily, DailyMode } from "@/app/generated/prisma/browser";
import { defaultAttempts } from "@/constants";
import { pokemonIds } from "@/constants/pokedex";
import { GameMode, isUnlimitedMode } from "@/hooks/useGameMode";

export type DailyByMode = Partial<Record<DailyMode, Daily>>;

export type Pokemon = {
  id: number;
  name: string;
  types: string[];
  height: number;
  weight: number;
  generation: number;
  sprite: string;
};

type FixedGuessArray = [number, number, number, number, number, number];

type DailyStorage = {
  date: string;
  guessedIds: number[];
  attempts: number;
  stats: {
    plays: number;
    wins: number;
    guesses: FixedGuessArray;
    streak: number;
    maxStreak: number;
  };
};

type UnlimitedStorage = {
  solution: number | null;
  guessedIds: number[];
  attempts: number;
};

//atom that gets the current Date and can be used to get dates of other days
export const dateAtom = atom<string | null>(null);
dateAtom.debugLabel = "dateAtom";

//function to fetch Daily entry from database
export const dailyDataAtom = atomWithQuery((get) => {
  const date = get(dateAtom);
  return {
    queryKey: ["daily", date],
    enabled: Boolean(date),
    queryFn: async () => {
      const response = await fetch(`/api/dailies?date=${date}`);
      if (!response.ok) {
        throw new Error("Network response was not OK");
      }
      const rows: Daily[] = await response.json();
      const byMode: DailyByMode = {};
      for (const entry of rows) {
        byMode[entry.mode] = entry;
      }
      return byMode;
    },
  };
});
dailyDataAtom.debugLabel = "dailyDataAtom";

export const classicUnlimitedAtom = atomWithStorage<UnlimitedStorage>(
  "classic_unlimited",
  {
    solution: null,
    guessedIds: [],
    attempts: defaultAttempts,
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
    attempts: defaultAttempts,
  },
  undefined,
  {
    getOnInit: true,
  },
);
whosthatpokemonUnlimitedAtom.debugLabel = "whosthatpokemonUnlimitedAtom";

export const pokemonToGuessAtom = atom<{
  classic: number | null;
  whosthatpokemon: number | null;
}>({
  classic: null,
  whosthatpokemon: null,
});
pokemonToGuessAtom.debugLabel = "pokemonToGuessAtom";

export const classicDailyAtom = atomWithStorage<DailyStorage>(
  "classic_daily",
  {
    date: "",
    guessedIds: [],
    attempts: defaultAttempts,
    stats: {
      plays: 0,
      wins: 0,
      guesses: [0, 0, 0, 0, 0, 0],
      streak: 0,
      maxStreak: 0,
    },
  },
  undefined,
  {
    getOnInit: true,
  },
);
classicDailyAtom.debugLabel = "classicDailyAtom";

export const whosthatpokemonDailyAtom = atomWithStorage<DailyStorage>(
  "whosthatpokemon_daily",
  {
    date: "",
    guessedIds: [],
    attempts: defaultAttempts,
    stats: {
      plays: 0,
      wins: 0,
      guesses: [0, 0, 0, 0, 0, 0],
      streak: 0,
      maxStreak: 0,
    },
  },
  undefined,
  {
    getOnInit: true,
  },
);
whosthatpokemonDailyAtom.debugLabel = "whosthatpokemonDailyAtom";

// Read-only derived views indexed by GameMode so UI components read directly from persisted storage
export const guessedItemsAtom = atom((get) => ({
  classic: get(classicDailyAtom).guessedIds,
  classicUnlimited: get(classicUnlimitedAtom).guessedIds,
  whosthatpokemon: get(whosthatpokemonDailyAtom).guessedIds,
  whosthatpokemonUnlimited: get(whosthatpokemonUnlimitedAtom).guessedIds,
}));
guessedItemsAtom.debugLabel = "guessedItemsAtom";

export const attemptsAtom = atom((get) => ({
  classic: get(classicDailyAtom).attempts ?? defaultAttempts,
  classicUnlimited: get(classicUnlimitedAtom).attempts ?? defaultAttempts,
  whosthatpokemon: get(whosthatpokemonDailyAtom).attempts ?? defaultAttempts,
  whosthatpokemonUnlimited:
    get(whosthatpokemonUnlimitedAtom).attempts ?? defaultAttempts,
}));
attemptsAtom.debugLabel = "attemptsAtom";

export const solutionsByModeAtom = atom((get) => {
  const daily = get(pokemonToGuessAtom);
  return {
    classic: daily.classic,
    whosthatpokemon: daily.whosthatpokemon,
    classicUnlimited: get(classicUnlimitedAtom).solution,
    whosthatpokemonUnlimited: get(whosthatpokemonUnlimitedAtom).solution,
  };
});
solutionsByModeAtom.debugLabel = "solutionsByModeAtom";

const unlimitedAtomsByMode = {
  classicUnlimited: classicUnlimitedAtom,
  whosthatpokemonUnlimited: whosthatpokemonUnlimitedAtom,
} as const;

const dailyAtomsByMode = {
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
          attempts: defaultAttempts,
        };
      }
      if (prev.solution !== null) return prev;
      const randomPokemonId =
        pokemonIds[Math.floor(Math.random() * pokemonIds.length)];
      return {
        solution: randomPokemonId,
        guessedIds: [],
        attempts: defaultAttempts,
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
    attempts: defaultAttempts,
  });
});
newGameAtom.debugLabel = "newGameAtom";

//derived writable atom that adds the value passed into the guessed item array
//! This atom has too many responsibilities. It should be broken up into smaller atoms
export const addGuessedItemAtom = atom(
  null,
  (get, set, newItemId: number, mode: GameMode) => {
    const isWrongGuess = newItemId !== get(solutionsByModeAtom)[mode];

    if (isUnlimitedMode(mode)) {
      set(unlimitedAtomsByMode[mode], (prev) => ({
        ...prev,
        guessedIds: [...prev.guessedIds, newItemId],
        attempts: isWrongGuess
          ? (prev.attempts ?? defaultAttempts) - 1
          : (prev.attempts ?? defaultAttempts),
      }));
      return;
    }

    set(dailyAtomsByMode[mode], (prev) => {
      const nextGuessedIds = [...prev.guessedIds, newItemId];
      if (isWrongGuess) {
        return {
          ...prev,
          guessedIds: nextGuessedIds,
          attempts: (prev.attempts ?? defaultAttempts) - 1,
        };
      }

      const newGuesses = [...prev.stats.guesses] as FixedGuessArray;
      newGuesses[nextGuessedIds.length - 1]++;
      const isNewRecord =
        mode === "classic"
          ? prev.stats.streak >= prev.stats.maxStreak
          : prev.stats.streak > prev.stats.maxStreak;

      return {
        ...prev,
        guessedIds: nextGuessedIds,
        stats: {
          guesses: newGuesses,
          wins: prev.stats.wins + 1,
          plays: prev.stats.plays + 1,
          streak: prev.stats.streak + 1,
          maxStreak: isNewRecord
            ? prev.stats.streak + 1
            : prev.stats.maxStreak,
        },
      };
    });
  },
);
addGuessedItemAtom.debugLabel = "addGuessedItemAtom";

//TODO: Localstorage stat to track if it's the first time the user is playing the game
//! The way framed does stats is it saves guesses as an array and it increments the value in the array correspondent to the guess. makes it easy to add into a chart
// The other values can just be incremented. If the user loses then reset streak and if they win increment streak. If streak is greater than max streak then set max streak to streak
// Don't save the results of archive games

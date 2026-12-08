import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { atomWithQuery } from "jotai-tanstack-query";
import type { Daily } from "@/app/generated/prisma/client";
import { defaultGuesses } from "@/constants";
import { pokedex } from "@/constants/pokedex";
import { GameMode } from "@/hooks/useGameMode";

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
  answers: number[];
  stats: {
    plays: number;
    wins: number;
    guesses: FixedGuessArray;
    streak: number;
    maxStreak: number;
  };
};

type GuessedItems = {
  classic: number[];
  classicUnlimited: number[];
  whosthatpokemon: number[];
  whosthatpokemonUnlimited: number[];
};

//the number of guesses a user has
export const guessAtom = atom({
  classic: defaultGuesses,
  classicUnlimited: defaultGuesses,
  whosthatpokemon: defaultGuesses,
  whosthatpokemonUnlimited: defaultGuesses,
});
guessAtom.debugLabel = "guessAtom";

//!find a way to set the inital value to localStorageItem if available. Also maybe track the classic answers and solution in the same atom to prevent desync
//atom that stores the pokemon that have been guessed
export const guessedItemsAtom = atom<GuessedItems>({
  classic: [],
  classicUnlimited: [],
  whosthatpokemon: [],
  whosthatpokemonUnlimited: [],
});
guessedItemsAtom.debugLabel = "guessedItemsAtom";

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
      const data: Daily | null = await response.json();
      return data;
    },
  };
});
dailyDataAtom.debugLabel = "dailyDataAtom";

export const firstDateAtom = atomWithQuery(() => ({
  queryKey: ["firstDate"],
  queryFn: async () => {
    const response = await fetch(`/api/first-date`);
    if (!response.ok) {
      throw new Error("Network response was not OK");
    }
    const data: Daily | null = await response.json();
    return data?.date ?? null;
  },
}));

export const classicPracticeSolutionAtom = atomWithStorage<number | null>(
  "classic_unlimited_solution",
  null,
  undefined,
  {
    getOnInit: true,
  },
);
classicPracticeSolutionAtom.debugLabel = "classicPracticeSolutionAtom";

export const whosthatpokemonPracticeSolutionAtom =
  atomWithStorage<number | null>(
    "whosthatpokemon_unlimited_solution",
    null,
    undefined,
    {
      getOnInit: true,
    },
  );

export const pokemonToGuessAtom = atom<{
  classic: number | null;
  classicUnlimited: number | null;
  whosthatpokemon: number | null;
  whosthatpokemonUnlimited: number | null;
}>({
  classic: null,
  classicUnlimited: null,
  whosthatpokemon: null,
  whosthatpokemonUnlimited: null,
});

export const classicAnswersAtom = atomWithStorage<DailyStorage>(
  "classic_answers_v2",
  {
    date: "",
    answers: [],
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
classicAnswersAtom.debugLabel = "classicAnswersAtom";

export const whosthatpokemonAnswersAtom = atomWithStorage<DailyStorage>(
  "whosthatpokemon_answers_v2",
  {
    date: "",
    answers: [],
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
whosthatpokemonAnswersAtom.debugLabel = "whosthatpokemonAnswersAtom";

export const classicPracticeAnswersAtom = atomWithStorage<number[]>(
  "classic_unlimited_answers",
  [],
  undefined,
  {
    getOnInit: true,
  },
);
classicPracticeAnswersAtom.debugLabel = "classicPracticeAnswersAtom";

export const whosthatpokemonPracticeAnswersAtom = atomWithStorage<number[]>(
  "whosthatpokemon_unlimited_answers",
  [],
  undefined,
  {
    getOnInit: true,
  },
);

//?maybe use enum for types or some other typescript feature
//! the mode that is the default is unable to save localStorage stats on reset

//derived writable atom that is attempting to reset all values back to their defaults
export const newGameAtom = atom(null, (get, set, mode: GameMode) => {
  if (mode === "classicUnlimited") {
    // Create a new Pokemon to guess.
    const newPokemonToGuess =
      pokedex[Math.floor(Math.random() * pokedex.length)].id;

    //resetting values
    set(guessedItemsAtom, (prev) => ({ ...prev, classicUnlimited: [] }));
    set(guessAtom, (prev) => ({ ...prev, classicUnlimited: defaultGuesses }));
    set(classicPracticeSolutionAtom, newPokemonToGuess);
    set(classicPracticeAnswersAtom, []);
  }
  if (mode === "whosthatpokemonUnlimited") {
    // Create a new Pokemon to guess.
    const newPokemonToGuess =
      pokedex[Math.floor(Math.random() * pokedex.length)].id;

    //resetting values
    set(guessedItemsAtom, (prev) => ({
      ...prev,
      whosthatpokemonUnlimited: [],
    }));
    set(guessAtom, (prev) => ({
      ...prev,
      whosthatpokemonUnlimited: defaultGuesses,
    }));
    set(whosthatpokemonPracticeSolutionAtom, newPokemonToGuess);
    set(whosthatpokemonPracticeAnswersAtom, []);
  }
});
newGameAtom.debugLabel = "newGameAtom";

//derived writable atom that adds the value passed into the guessed item array
//! This atom has too many responsibilities. It should be broken up into smaller atoms
export const addGuessedItemAtom = atom(
  null,
  (get, set, newItemId: number, mode: GameMode) => {
    set(guessedItemsAtom, (prev) => ({
      ...prev,
      [mode]: [...prev[mode], newItemId],
    }));
    // Here I am adding the guessed item to localStorage
    if (mode === "classic") {
      set(classicAnswersAtom, (prev) => ({
        ...prev,
        answers: [...prev.answers, newItemId],
      }));
    } else if (mode === "classicUnlimited") {
      set(classicPracticeAnswersAtom, (prev) => [...prev, newItemId]);
    } else if (mode === "whosthatpokemon") {
      set(whosthatpokemonAnswersAtom, (prev) => ({
        ...prev,
        answers: [...prev.answers, newItemId],
      }));
    } else if (mode === "whosthatpokemonUnlimited") {
      set(whosthatpokemonPracticeAnswersAtom, (prev) => [...prev, newItemId]);
    }
    // Decrementing guesses if the item is not the correct answer
    if (newItemId !== get(pokemonToGuessAtom)[mode]) {
      set(guessAtom, (prev) => ({
        ...prev,
        [mode]: prev[mode] - 1,
      }));
    } else {
      // updating stats and localstorage on win
      if (mode === "classic") {
        set(classicAnswersAtom, (prev) => {
          const newGuesses = [...prev.stats.guesses] as FixedGuessArray;
          newGuesses[prev.answers.length - 1]++;
          return {
            ...prev,
            stats: {
              guesses: newGuesses,
              wins: prev.stats.wins + 1,
              plays: prev.stats.plays + 1,
              streak: prev.stats.streak + 1,
              maxStreak:
                prev.stats.streak >= prev.stats.maxStreak
                  ? prev.stats.streak + 1
                  : prev.stats.maxStreak,
            },
          };
        });
      }
      if (mode === "whosthatpokemon") {
        set(whosthatpokemonAnswersAtom, (prev) => {
          const newGuesses = [...prev.stats.guesses] as FixedGuessArray;
          newGuesses[prev.answers.length - 1]++;
          return {
            ...prev,
            stats: {
              guesses: newGuesses,
              wins: prev.stats.wins + 1,
              plays: prev.stats.plays + 1,
              streak: prev.stats.streak + 1,
              maxStreak:
                prev.stats.streak > prev.stats.maxStreak
                  ? prev.stats.streak + 1
                  : prev.stats.maxStreak,
            },
          };
        });
      }
    }
  },
);
addGuessedItemAtom.debugLabel = "addGuessedItemAtom";

//TODO: Localstorage stat to track if it's the first time the user is playing the game
//! The way framed does stats is it saves guesses as an array and it increments the value in the array correspondent to the guess. makes it easy to add into a chart
// The other values can just be incremented. If the user loses then reset streak and if they win increment streak. If streak is greater than max streak then set max streak to streak
// Don't save the results of archive games

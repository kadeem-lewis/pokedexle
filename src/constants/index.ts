import { DailyMode } from "@/generated/prisma/enums";

export const SITE_URL = "https://pokedexle.com";
export const DAILY_MODES: readonly DailyMode[] = Object.values(DailyMode);

export const DEFAULT_ATTEMPTS = 8;
export const hectogramConversion = 0.22046; //hectograms to pounds
export const decimeterConversion = 3.937; //decimeters to inches

export const HEADINGS_MAP = {
  name: "The name and image of the guessed Pokémon",
  gen: "The generation in which the Pokémon was introduced",
  "type 1": "The Pokémon's Primary Typing",
  "Type 2": "The Pokémon's Secondary Typing",
  color: "The Pokémon's color according to the Pokédex",
  stage: "The evolution stage of the Pokémon",
  height: "The Pokémon's height",
  weight: "The Pokémon's weight",
};

export const HEADINGS = Object.keys(HEADINGS_MAP);

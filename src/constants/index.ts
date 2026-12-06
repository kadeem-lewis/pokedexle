import type { Pokemon } from "@/atoms/GameAtoms";
import pokedexData from "@/data/pokedex.json";

export const defaultGuesses = 6;
export const hectogramConversion = 0.22046; //hectograms to pounds
export const decimeterConversion = 3.937; //decimeters to inches

export const HEADINGS = ["Name", "Gen", "Type 1", "Type 2", "Height", "Weight"];

export const pokedex: Pokemon[] = pokedexData;

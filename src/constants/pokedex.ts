import type { Pokemon } from "@/atoms/GameAtoms";
import pokedexData from "@/data/pokedex.json";

export const pokedex = pokedexData as readonly Pokemon[];

export const pokemonIds: readonly number[] = pokedex.map((p) => p.id);

export const pokemonMap: ReadonlyMap<number, Pokemon> = new Map(pokedex.map((p) => [p.id, p]));

const idsByGeneration: ReadonlyMap<number, number[]> = new Map(
  pokedex.reduce((acc, p) => {
    if (!acc.has(p.generation)) {
      acc.set(p.generation, []);
    }
    acc.get(p.generation)?.push(p.id);
    return acc;
  }, new Map<number, number[]>()),
);

export const availableGenerations: readonly number[] = [...idsByGeneration.keys()].sort(
  (a, b) => a - b,
);

export const getPokemon = (id: number): Pokemon => {
  const pokemon = pokemonMap.get(id);
  if (!pokemon) {
    throw new Error(`Pokemon with id ${id} not found`);
  }
  return pokemon;
};

export const getPokemonPool = (generations?: readonly number[]): readonly number[] => {
  if (!generations || generations.length === 0) {
    return pokemonIds;
  }
  const pool = [...new Set(generations)].flatMap((gen) => idsByGeneration.get(gen) ?? []);
  return pool.length > 0 ? pool : pokemonIds;
};

export const pickRandomPokemonId = (generations?: readonly number[]): number => {
  const pool = getPokemonPool(generations);
  return pool[Math.floor(Math.random() * pool.length)];
};

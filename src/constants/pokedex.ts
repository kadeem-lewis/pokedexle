import type { Pokemon } from "@/atoms/GameAtoms";
import pokedexData from "@/data/pokedex.json";

export const pokedex: readonly Pokemon[] = pokedexData;

export const pokemonIds: readonly number[] = pokedex.map((p) => p.id);

export const pokemonMap: ReadonlyMap<number, Pokemon> = new Map(
  pokedex.map((p) => [p.id, p]),
);

const idsByGeneration: ReadonlyMap<number, number[]> = new Map(
  pokedex.reduce((acc, p) => {
    if (!acc.has(p.generation)) {
      acc.set(p.generation, []);
    }
    acc.get(p.generation)?.push(p.id);
    return acc;
  }, new Map<number, number[]>()),
);

export const getPokemon = (id: number): Pokemon => {
  const pokemon = pokemonMap.get(id);
  if (!pokemon) {
    throw new Error(`Pokemon with id ${id} not found`);
  }
  return pokemon;
};

export const getPokemonPool = (generations: number[]) => {
  return generations.flatMap((gen) => idsByGeneration.get(gen) ?? []);
};

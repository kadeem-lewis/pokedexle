import type { Pokemon } from "@/atoms/GameAtoms";

export type PokemonSearchEntry = {
  pokemon: Pokemon;
  searchName: string;
  reversedName: string;
  types: Pokemon["types"];
};

/**
 * Normalize Pokémon display names and user search queries for consistent matching.
 * Preserves Unicode diacritics for Fuse.js (`ignoreDiacritics: true`) while mapping
 * gender symbols and stripping punctuation/apostrophes that hurt fuzzy ranking.
 */
export function normalizePokemonSearch(value: string): string {
  return value
    .replace(/♀/g, " f")
    .replace(/♂/g, " m")
    .replace(/['’]/g, "")
    .replace(/[-:.()]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Build in-memory Fuse.js search records without adding raw slugs to pokedex.json.
 * `reversedName` lets queries like "raichu alola" or "lycanroc dusk" match
 * official names like "Alolan Raichu" and "Dusk Lycanroc".
 */
export function buildPokemonSearchEntries(pokedex: readonly Pokemon[]): PokemonSearchEntry[] {
  return pokedex.map((pokemon) => {
    const searchName = normalizePokemonSearch(pokemon.name);
    const words = searchName.split(" ");
    const reversedName = words.length > 1 ? [...words].reverse().join(" ") : "";

    return {
      pokemon,
      searchName,
      reversedName,
      types: pokemon.types,
    };
  });
}

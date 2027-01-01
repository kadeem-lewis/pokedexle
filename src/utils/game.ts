import { pokemonMap } from "@/constants/pokedex";
/**
 * Decode an unlimited-mode `?x=` challenge query parameter into a valid Pokémon ID, or `null` if invalid.
 */
export function decodeChallengeId(rawChallenge?: string): number | null {
  if (!rawChallenge) return null;
  try {
    const id = Number(decodeURIComponent(atob(rawChallenge)));
    return Number.isInteger(id) && pokemonMap.has(id) ? id : null;
  } catch {
    return null;
  }
}

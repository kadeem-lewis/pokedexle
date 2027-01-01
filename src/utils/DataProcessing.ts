import { POKEMON_COLORS, type Pokemon, type PokemonColor } from "@/atoms/GameAtoms";
import type { PokemonType } from "@/components/game/PokemonTypes";

export type RawPokemon = {
  id: number;
  name: string;
  height: number;
  weight: number;
  pokemon_species_id: number;
  pokemontypes: Array<{
    type: {
      name: PokemonType;
    };
  }>;
  pokemonspecy: {
    generation_id: number;
    evolves_from_species_id: number | null;
    pokemoncolor: {
      name: string;
    } | null;
    pokemonspeciesnames: Array<{
      name: string;
    }>;
  };
  pokemonforms: Array<{
    form_name: string;
    is_default: boolean;
    is_battle_only: boolean;
    is_mega: boolean;
    versiongroup: {
      generation_id: number;
    } | null;
    pokemonformnames: Array<{
      name: string;
      pokemon_name: string;
    }>;
  }>;
};

export type ShowdownPokedex = Record<string, { color?: string } | undefined>;

const POKEMON_COLOR_SET: ReadonlySet<string> = new Set(POKEMON_COLORS);

const REGIONAL_FORM_PATTERN = /-(alola|galar|hisui|paldea)(-|$)/;

/**
 * Curated allowlist of regional and gameplay-distinct alternate Pokémon IDs:
 * - 57 regional forms (Alola: 18, Galar: 19, Hisui: 16, Paldea: 4)
 * - 31 core gameplay alternate forms (Deoxys, Keldeo, Dusk Lycanroc, Therian Enamorus removed: identical Classic clues)
 * - 3 borderline forms (Basculin White-Striped, Meowstic (F), Oinkologne (F))
 * Excludes Mega, Gigantamax, battle-only, Totem, Cosplay/Cap/Partner Pikachu & Eevee,
 * Minior color variants, Koraidon/Miraidon ride modes, Power Construct duplicates, Eternamax,
 * and forms whose Classic feedback matches their base species (e.g. Indeedee-F, Basculegion-F,
 * Blue-Striped Basculin, Low Key Toxtricity).
 */
export const INCLUDED_ALT_FORM_IDS: ReadonlySet<number> = new Set([
  // Alola (18)
  10091,
  10092,
  10100,
  10101,
  10102,
  10103,
  10104,
  10105,
  10106,
  10107,
  10108,
  10109,
  10110,
  10111,
  10112,
  10113,
  10114,
  10115,
  // Galar (19) - excludes 10178 Zen Galarian Darmanitan (battle-only)
  10161,
  10162,
  10163,
  10164,
  10165,
  10166,
  10167,
  10168,
  10169,
  10170,
  10171,
  10172,
  10173,
  10174,
  10175,
  10176,
  10177,
  10179,
  10180,
  // Hisui (16)
  10229,
  10230,
  10231,
  10232,
  10233,
  10234,
  10235,
  10236,
  10237,
  10238,
  10239,
  10240,
  10241,
  10242,
  10243,
  10244,
  // Paldea (4)
  10250,
  10251,
  10252,
  10253,
  // Core gameplay alternate forms (31)
  10004,
  10005, // Wormadam Sandy / Trash
  10006, // Shaymin Sky
  10007, // Giratina Origin
  10008,
  10009,
  10010,
  10011,
  10012, // Rotom Heat / Wash / Frost / Fan / Mow
  10019,
  10020,
  10021, // Therian Tornadus / Thundurus / Landorus
  10022,
  10023, // Kyurem Black / White
  10086, // Hoopa Unbound
  10123,
  10124,
  10125, // Oricorio Pom-Pom / Pa'u / Sensu
  10126, // Lycanroc Midnight
  10155,
  10156, // Necrozma Dusk / Dawn
  10181, // Zygarde 10%
  10191, // Urshifu Rapid Strike
  10193,
  10194, // Calyrex Ice / Shadow
  10245,
  10246, // Dialga / Palkia Origin
  10272, // Ursaluna Bloodmoon
  10273,
  10274,
  10275, // Ogerpon Wellspring / Hearthflame / Cornerstone
  // Borderline forms with distinct Classic clues (3)
  10247, // Basculin White-Striped (Gen 8)
  10025,
  10254, // Meowstic (F) (white) / Oinkologne (F) (brown)
]);

const SHOWDOWN_SLUG_ALIASES: Readonly<Record<string, string>> = {
  darmanitangalarstandard: "darmanitangalar",
  taurospaldeacombatbreed: "taurospaldeacombat",
  taurospaldeablazebreed: "taurospaldeablaze",
  taurospaldeaaquabreed: "taurospaldeaaqua",
  necrozmadusk: "necrozmaduskmane",
  necrozmadawn: "necrozmadawnwings",
  ogerponwellspringmask: "ogerponwellspring",
  ogerponhearthflamemask: "ogerponhearthflame",
  ogerponcornerstonemask: "ogerponcornerstone",
  meowsticfemale: "meowsticf",
  oinkolognefemale: "oinkolognef",
};

const FORM_NAME_CLEANUPS: Readonly<Record<number, string>> = {
  29: "Nidoran (F)",
  32: "Nidoran (M)",
  678: "Meowstic (M)",
  916: "Oinkologne (M)",
  10025: "Meowstic (F)",
  10123: "Pom-Pom Oricorio",
  10177: "Galarian Darmanitan",
  10254: "Oinkologne (F)",
};

function toShowdownKey(name: string): string {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  return SHOWDOWN_SLUG_ALIASES[normalized] ?? normalized;
}

function isPokemonColor(value: string | undefined): value is PokemonColor {
  return value !== undefined && POKEMON_COLOR_SET.has(value);
}

/**
 * Resolve a form-level color from Pokémon Showdown's pokedex.json using its raw PokéAPI slug.
 * Returns undefined when no valid matching color exists.
 */
export function lookupShowdownColor(
  rawName: string,
  showdownPokedex?: ShowdownPokedex,
): PokemonColor | undefined {
  if (!showdownPokedex) return undefined;
  const entry = showdownPokedex[toShowdownKey(rawName)];
  const color = entry?.color?.toLowerCase();
  return isPokemonColor(color) ? color : undefined;
}

/**
 * Compute each species' evolution stage (1, 2, or 3) by memoized walk of evolves_from_species_id.
 * Guards against malformed cycles so traversal always terminates.
 */
export function computeEvolutionStageMap(pokemonData: readonly RawPokemon[]): Map<number, number> {
  const parentBySpeciesId = new Map<number, number | null>();
  for (const pokemon of pokemonData) {
    const speciesId = pokemon.pokemon_species_id;
    if (!parentBySpeciesId.has(speciesId)) {
      parentBySpeciesId.set(speciesId, pokemon.pokemonspecy.evolves_from_species_id);
    }
  }

  const stageMap = new Map<number, number>();
  const visiting = new Set<number>();

  const getStage = (speciesId: number): number => {
    const cached = stageMap.get(speciesId);
    if (cached !== undefined) return cached;

    if (visiting.has(speciesId)) {
      return 1;
    }

    const parentId = parentBySpeciesId.get(speciesId) ?? null;
    if (parentId === null || !parentBySpeciesId.has(parentId)) {
      stageMap.set(speciesId, 1);
      return 1;
    }

    visiting.add(speciesId);
    const stage = 1 + getStage(parentId);
    visiting.delete(speciesId);

    stageMap.set(speciesId, stage);
    return stage;
  };

  for (const speciesId of parentBySpeciesId.keys()) {
    getStage(speciesId);
  }

  return stageMap;
}

/**
 * Resolve the official English display name for a Pokémon entry.
 * Throws if an included entry is missing its official English name so
 * `pnpm populate` fails loudly instead of inventing a fallback.
 * Base Pokémon with an included non-regional alt form use their form name when available
 * so players can distinguish them from their alternate forms (e.g. Midday Lycanroc vs Midnight Lycanroc).
 */
export function resolvePokemonName(
  pokemon: RawPokemon,
  disambiguatedSpeciesIds: ReadonlySet<number>,
): string {
  const cleanup = FORM_NAME_CLEANUPS[pokemon.id];
  if (cleanup) return cleanup;

  const speciesName = pokemon.pokemonspecy.pokemonspeciesnames[0]?.name;
  if (!speciesName) {
    throw new Error(`Missing English species name for ${pokemon.id} (${pokemon.name})`);
  }

  const formPokemonName = pokemon.pokemonforms[0]?.pokemonformnames[0]?.pokemon_name;

  if (pokemon.id >= 10000) {
    if (!formPokemonName) {
      throw new Error(`Missing English form name for ${pokemon.id} (${pokemon.name})`);
    }
    return formPokemonName;
  }

  if (disambiguatedSpeciesIds.has(pokemon.pokemon_species_id) && formPokemonName) {
    return formPokemonName;
  }

  return speciesName;
}

/**
 * Compute a stable key for every Classic-mode feedback clue so identical forms
 * of the same species are never included as ambiguous coin-flip answers.
 */
export function getClassicFingerprint(
  pokemon: Pick<Pokemon, "generation" | "types" | "color" | "evolutionStage" | "height" | "weight">,
): string {
  return `${pokemon.generation}|${pokemon.types.join(",")}|${pokemon.color}|${pokemon.evolutionStage}|${pokemon.height}|${pokemon.weight}`;
}

export function updatePokemonData(
  pokemonData: readonly RawPokemon[],
  showdownPokedex?: ShowdownPokedex,
): Pokemon[] {
  const included = pokemonData
    .filter((pokemon) => pokemon.id < 10000 || INCLUDED_ALT_FORM_IDS.has(pokemon.id))
    .sort((a, b) => a.id - b.id);

  const evolutionStageMap = computeEvolutionStageMap(pokemonData);

  // Deduplicate alt forms whose Classic feedback clues match an earlier form of the same species.
  // Sorting by ascending id ensures base species (< 10000) are always kept over alt forms.
  const seenFingerprintsBySpecies = new Map<number, Set<string>>();
  const deduped: Array<{ raw: RawPokemon; data: Omit<Pokemon, "name"> }> = [];

  for (const pokemon of included) {
    const formGeneration =
      pokemon.id >= 10000 ? pokemon.pokemonforms[0]?.versiongroup?.generation_id : undefined;
    const generation = formGeneration ?? pokemon.pokemonspecy.generation_id;

    const types: PokemonType[] = pokemon.pokemontypes.map((entry) => entry.type.name);
    if (types.length === 1) {
      types.push("none");
    }

    const speciesColor = pokemon.pokemonspecy.pokemoncolor?.name?.toLowerCase();
    const showdownColor =
      pokemon.id >= 10000 ? lookupShowdownColor(pokemon.name, showdownPokedex) : undefined;
    let color: PokemonColor;
    if (showdownColor) {
      color = showdownColor;
    } else if (isPokemonColor(speciesColor)) {
      color = speciesColor;
    } else {
      throw new Error(`Invalid or missing species color for ${pokemon.id} (${pokemon.name})`);
    }

    const evolutionStage = evolutionStageMap.get(pokemon.pokemon_species_id) ?? 1;
    const sprite = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;

    const data: Omit<Pokemon, "name"> = {
      id: pokemon.id,
      generation,
      types,
      color,
      evolutionStage,
      sprite,
      height: pokemon.height,
      weight: pokemon.weight,
    };

    const speciesId = pokemon.pokemon_species_id;
    let seen = seenFingerprintsBySpecies.get(speciesId);
    if (!seen) {
      seen = new Set<string>();
      seenFingerprintsBySpecies.set(speciesId, seen);
    }

    const fingerprint = getClassicFingerprint(data);
    if (pokemon.id >= 10000 && seen.has(fingerprint)) {
      continue;
    }
    seen.add(fingerprint);
    deduped.push({ raw: pokemon, data });
  }

  // Only disambiguate base species that still have at least one kept non-regional alt form.
  const disambiguatedSpeciesIds = new Set<number>();
  for (const { raw } of deduped) {
    if (raw.id >= 10000 && !REGIONAL_FORM_PATTERN.test(raw.name)) {
      disambiguatedSpeciesIds.add(raw.pokemon_species_id);
    }
  }

  return deduped.map(({ raw, data }): Pokemon => ({
    ...data,
    name: resolvePokemonName(raw, disambiguatedSpeciesIds),
  }));
}

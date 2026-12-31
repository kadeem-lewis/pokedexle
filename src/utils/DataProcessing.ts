import { POKEMON_COLORS, type Pokemon, type PokemonColor } from "@/atoms/GameAtoms";
import type { PokemonType } from "@/features/game/PokemonTypes";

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
 * - 37 core gameplay alternate forms
 * - 7 borderline forms (Basculin Blue/White-Striped, gender-distinct forms, Low Key Toxtricity)
 * Excludes Mega, Gigantamax, battle-only, Totem, Cosplay/Cap/Partner Pikachu & Eevee,
 * Minior color variants, Koraidon/Miraidon ride modes, Power Construct duplicates, and Eternamax.
 */
export const INCLUDED_ALT_FORM_IDS: ReadonlySet<number> = new Set([
  // Alola (18)
  10091, 10092, 10100, 10101, 10102, 10103, 10104, 10105, 10106, 10107, 10108, 10109, 10110, 10111,
  10112, 10113, 10114, 10115,
  // Galar (19) - excludes 10178 Zen Galarian Darmanitan (battle-only)
  10161, 10162, 10163, 10164, 10165, 10166, 10167, 10168, 10169, 10170, 10171, 10172, 10173, 10174,
  10175, 10176, 10177, 10179, 10180,
  // Hisui (16)
  10229, 10230, 10231, 10232, 10233, 10234, 10235, 10236, 10237, 10238, 10239, 10240, 10241, 10242,
  10243, 10244,
  // Paldea (4)
  10250, 10251, 10252, 10253,
  // Core gameplay alternate forms (37)
  10001, 10002, 10003, // Deoxys Attack / Defense / Speed
  10004, 10005, // Wormadam Sandy / Trash
  10006, // Shaymin Sky
  10007, // Giratina Origin
  10008, 10009, 10010, 10011, 10012, // Rotom Heat / Wash / Frost / Fan / Mow
  10019, 10020, 10021, 10249, // Therian Forces of Nature
  10022, 10023, // Kyurem Black / White
  10024, // Keldeo Resolute
  10086, // Hoopa Unbound
  10123, 10124, 10125, // Oricorio Pom-Pom / Pa'u / Sensu
  10126, 10152, // Lycanroc Midnight / Dusk
  10155, 10156, // Necrozma Dusk / Dawn
  10181, // Zygarde 10%
  10191, // Urshifu Rapid Strike
  10193, 10194, // Calyrex Ice / Shadow
  10245, 10246, // Dialga / Palkia Origin
  10272, // Ursaluna Bloodmoon
  10273, 10274, 10275, // Ogerpon Wellspring / Hearthflame / Cornerstone
  // Borderline forms (7)
  10016, 10247, // Basculin Blue-Striped / White-Striped
  10025, 10186, 10248, 10254, // Female Meowstic / Indeedee / Basculegion / Oinkologne
  10184, // Toxtricity Low Key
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
  indeedeefemale: "indeedeef",
  basculegionfemale: "basculegionf",
  oinkolognefemale: "oinkolognef",
};

const FORM_NAME_CLEANUPS: Readonly<Record<number, string>> = {
  10123: "Pom-Pom Oricorio",
  10177: "Galarian Darmanitan",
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

function formatFallbackFormName(speciesName: string, formName: string): string {
  const cleanedForm = formName
    .split("-")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
  return cleanedForm ? `${speciesName} (${cleanedForm})` : speciesName;
}

/**
 * Resolve the official English display name for a Pokémon entry.
 * Base Pokémon with an included non-regional alt form use their form name when available
 * so players can distinguish them from their alternate forms (e.g. Midday Lycanroc vs Dusk Lycanroc).
 */
export function resolvePokemonName(
  pokemon: RawPokemon,
  disambiguatedSpeciesIds: ReadonlySet<number>,
): string {
  const cleanup = FORM_NAME_CLEANUPS[pokemon.id];
  if (cleanup) return cleanup;

  const speciesName = pokemon.pokemonspecy.pokemonspeciesnames[0]?.name || pokemon.name;
  const form = pokemon.pokemonforms[0];
  const formPokemonName = form?.pokemonformnames[0]?.pokemon_name;

  if (pokemon.id >= 10000) {
    if (formPokemonName) return formPokemonName;
    return formatFallbackFormName(speciesName, form?.form_name ?? "");
  }

  if (disambiguatedSpeciesIds.has(pokemon.pokemon_species_id) && formPokemonName) {
    return formPokemonName;
  }

  return speciesName;
}

export function updatePokemonData(
  pokemonData: readonly RawPokemon[],
  showdownPokedex?: ShowdownPokedex,
): Pokemon[] {
  const included = pokemonData.filter(
    (pokemon) => pokemon.id < 10000 || INCLUDED_ALT_FORM_IDS.has(pokemon.id),
  );

  const disambiguatedSpeciesIds = new Set<number>();
  for (const pokemon of included) {
    if (pokemon.id >= 10000 && !REGIONAL_FORM_PATTERN.test(pokemon.name)) {
      disambiguatedSpeciesIds.add(pokemon.pokemon_species_id);
    }
  }

  const evolutionStageMap = computeEvolutionStageMap(pokemonData);

  return included
    .map((pokemon): Pokemon => {
      const name = resolvePokemonName(pokemon, disambiguatedSpeciesIds);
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
      const color: PokemonColor =
        showdownColor ?? (isPokemonColor(speciesColor) ? speciesColor : "gray");

      const evolutionStage = evolutionStageMap.get(pokemon.pokemon_species_id) ?? 1;
      const sprite = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;

      return {
        id: pokemon.id,
        name,
        generation,
        types,
        color,
        evolutionStage,
        sprite,
        height: pokemon.height,
        weight: pokemon.weight,
      };
    })
    .sort((a, b) => a.id - b.id);
}

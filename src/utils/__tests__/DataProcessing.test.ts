import { describe, expect, it } from "vitest";
import pokedexData from "@/data/pokedex.json";
import { POKEMON_COLORS, type Pokemon } from "@/atoms/GameAtoms";
import {
  INCLUDED_ALT_FORM_IDS,
  computeEvolutionStageMap,
  lookupShowdownColor,
  updatePokemonData,
  type RawPokemon,
  type ShowdownPokedex,
} from "../DataProcessing";

function makeRawPokemon(overrides: Partial<RawPokemon> & { id: number; name: string }): RawPokemon {
  const speciesId = overrides.pokemon_species_id ?? overrides.id;
  return {
    id: overrides.id,
    name: overrides.name,
    height: overrides.height ?? 10,
    weight: overrides.weight ?? 100,
    pokemon_species_id: speciesId,
    pokemontypes: overrides.pokemontypes ?? [{ type: { name: "normal" } }],
    pokemonspecy: overrides.pokemonspecy ?? {
      generation_id: 1,
      evolves_from_species_id: null,
      pokemoncolor: { name: "yellow" },
      pokemonspeciesnames: [{ name: overrides.name }],
    },
    pokemonforms: overrides.pokemonforms ?? [
      {
        form_name: "",
        is_default: true,
        is_battle_only: false,
        is_mega: false,
        versiongroup: { generation_id: 1 },
        pokemonformnames: [{ name: "", pokemon_name: "" }],
      },
    ],
  };
}

describe("computeEvolutionStageMap", () => {
  it("computes stages for standalone, 2-stage, 3-stage, baby, branching, and regional lines", () => {
    const raw: RawPokemon[] = [
      // Standalone
      makeRawPokemon({ id: 128, name: "tauros" }),
      // 3-stage with baby (Pichu -> Pikachu -> Raichu)
      makeRawPokemon({
        id: 172,
        name: "pichu",
        pokemonspecy: {
          generation_id: 2,
          evolves_from_species_id: null,
          pokemoncolor: { name: "yellow" },
          pokemonspeciesnames: [{ name: "Pichu" }],
        },
      }),
      makeRawPokemon({
        id: 25,
        name: "pikachu",
        pokemonspecy: {
          generation_id: 1,
          evolves_from_species_id: 172,
          pokemoncolor: { name: "yellow" },
          pokemonspeciesnames: [{ name: "Pikachu" }],
        },
      }),
      makeRawPokemon({
        id: 26,
        name: "raichu",
        pokemonspecy: {
          generation_id: 1,
          evolves_from_species_id: 25,
          pokemoncolor: { name: "yellow" },
          pokemonspeciesnames: [{ name: "Raichu" }],
        },
      }),
      // Branching (Eevee -> Vaporeon / Jolteon)
      makeRawPokemon({ id: 133, name: "eevee" }),
      makeRawPokemon({
        id: 134,
        name: "vaporeon",
        pokemonspecy: {
          generation_id: 1,
          evolves_from_species_id: 133,
          pokemoncolor: { name: "blue" },
          pokemonspeciesnames: [{ name: "Vaporeon" }],
        },
      }),
      // Regional evolution (Corsola -> Cursola, shared species)
      makeRawPokemon({ id: 222, name: "corsola" }),
      makeRawPokemon({
        id: 10173,
        name: "corsola-galar",
        pokemon_species_id: 222,
      }),
      makeRawPokemon({
        id: 864,
        name: "cursola",
        pokemonspecy: {
          generation_id: 8,
          evolves_from_species_id: 222,
          pokemoncolor: { name: "white" },
          pokemonspeciesnames: [{ name: "Cursola" }],
        },
      }),
    ];

    const stages = computeEvolutionStageMap(raw);
    expect(stages.get(128)).toBe(1);
    expect(stages.get(172)).toBe(1);
    expect(stages.get(25)).toBe(2);
    expect(stages.get(26)).toBe(3);
    expect(stages.get(133)).toBe(1);
    expect(stages.get(134)).toBe(2);
    expect(stages.get(222)).toBe(1);
    expect(stages.get(864)).toBe(2);
  });

  it("terminates safely on malformed cycles", () => {
    const raw: RawPokemon[] = [
      makeRawPokemon({
        id: 1,
        name: "a",
        pokemonspecy: {
          generation_id: 1,
          evolves_from_species_id: 2,
          pokemoncolor: { name: "red" },
          pokemonspeciesnames: [{ name: "A" }],
        },
      }),
      makeRawPokemon({
        id: 2,
        name: "b",
        pokemonspecy: {
          generation_id: 1,
          evolves_from_species_id: 1,
          pokemoncolor: { name: "red" },
          pokemonspeciesnames: [{ name: "B" }],
        },
      }),
    ];

    const stages = computeEvolutionStageMap(raw);
    expect(stages.get(1)).toBeGreaterThanOrEqual(1);
    expect(stages.get(2)).toBeGreaterThanOrEqual(1);
  });
});

describe("lookupShowdownColor", () => {
  const showdown: ShowdownPokedex = {
    vulpixalola: { color: "White" },
    meowsticf: { color: "White" },
    taurospaldeablaze: { color: "Black" },
    invalidcolor: { color: "Magenta" },
  };

  it("resolves direct keys and slug aliases case-insensitively", () => {
    expect(lookupShowdownColor("vulpix-alola", showdown)).toBe("white");
    expect(lookupShowdownColor("meowstic-female", showdown)).toBe("white");
    expect(lookupShowdownColor("tauros-paldea-blaze-breed", showdown)).toBe("black");
  });

  it("returns undefined for missing entries or invalid colors", () => {
    expect(lookupShowdownColor("unknown-form", showdown)).toBeUndefined();
    expect(lookupShowdownColor("invalid-color", showdown)).toBeUndefined();
  });
});

describe("updatePokemonData", () => {
  it("filters out excluded alt forms, disambiguates non-regional base forms, and applies Showdown colors", () => {
    const raw: RawPokemon[] = [
      makeRawPokemon({
        id: 26,
        name: "raichu",
        pokemonspecy: {
          generation_id: 1,
          evolves_from_species_id: null,
          pokemoncolor: { name: "yellow" },
          pokemonspeciesnames: [{ name: "Raichu" }],
        },
      }),
      makeRawPokemon({
        id: 10100,
        name: "raichu-alola",
        pokemon_species_id: 26,
        pokemontypes: [{ type: { name: "electric" } }, { type: { name: "psychic" } }],
        pokemonspecy: {
          generation_id: 1,
          evolves_from_species_id: null,
          pokemoncolor: { name: "yellow" },
          pokemonspeciesnames: [{ name: "Raichu" }],
        },
        pokemonforms: [
          {
            form_name: "alola",
            is_default: false,
            is_battle_only: false,
            is_mega: false,
            versiongroup: { generation_id: 7 },
            pokemonformnames: [{ name: "Alolan Form", pokemon_name: "Alolan Raichu" }],
          },
        ],
      }),
      makeRawPokemon({
        id: 745,
        name: "lycanroc-midday",
        pokemontypes: [{ type: { name: "rock" } }],
        pokemonspecy: {
          generation_id: 7,
          evolves_from_species_id: null,
          pokemoncolor: { name: "brown" },
          pokemonspeciesnames: [{ name: "Lycanroc" }],
        },
        pokemonforms: [
          {
            form_name: "midday",
            is_default: true,
            is_battle_only: false,
            is_mega: false,
            versiongroup: { generation_id: 7 },
            pokemonformnames: [{ name: "Midday Form", pokemon_name: "Midday Lycanroc" }],
          },
        ],
      }),
      makeRawPokemon({
        id: 10152,
        name: "lycanroc-dusk",
        pokemon_species_id: 745,
        pokemontypes: [{ type: { name: "rock" } }],
        pokemonspecy: {
          generation_id: 7,
          evolves_from_species_id: null,
          pokemoncolor: { name: "brown" },
          pokemonspeciesnames: [{ name: "Lycanroc" }],
        },
        pokemonforms: [
          {
            form_name: "dusk",
            is_default: false,
            is_battle_only: false,
            is_mega: false,
            versiongroup: { generation_id: 7 },
            pokemonformnames: [{ name: "Dusk Form", pokemon_name: "Dusk Lycanroc" }],
          },
        ],
      }),
      // Excluded forms (battle-only / cap / mega)
      makeRawPokemon({ id: 10117, name: "greninja-ash" }),
      makeRawPokemon({ id: 10099, name: "pikachu-alola-cap" }),
      makeRawPokemon({ id: 10034, name: "charizard-mega-x" }),
    ];

    const result = updatePokemonData(raw, { raichualola: { color: "Brown" } });
    expect(result.map((p) => p.id)).toEqual([26, 745, 10100, 10152]);

    const baseRaichu = result.find((p) => p.id === 26)!;
    expect(baseRaichu.name).toBe("Raichu");
    expect(baseRaichu.color).toBe("yellow");

    const alolanRaichu = result.find((p) => p.id === 10100)!;
    expect(alolanRaichu.name).toBe("Alolan Raichu");
    expect(alolanRaichu.generation).toBe(7);
    expect(alolanRaichu.types).toEqual(["electric", "psychic"]);
    expect(alolanRaichu.color).toBe("brown");

    const middayLycanroc = result.find((p) => p.id === 745)!;
    expect(middayLycanroc.name).toBe("Midday Lycanroc");
    expect(middayLycanroc.types).toEqual(["rock", "none"]);

    const duskLycanroc = result.find((p) => p.id === 10152)!;
    expect(duskLycanroc.name).toBe("Dusk Lycanroc");
  });
});

describe("generated pokedex.json integrity", () => {
  const pokedex = pokedexData as Pokemon[];
  const byId = new Map(pokedex.map((p) => [p.id, p]));
  const validColors = new Set<string>(POKEMON_COLORS);

  it("contains all 1,025 base species and all 101 curated alt forms with unique IDs and names", () => {
    expect(INCLUDED_ALT_FORM_IDS.size).toBe(101);
    expect(pokedex.length).toBe(1126);
    expect(new Set(pokedex.map((p) => p.id)).size).toBe(1126);
    expect(new Set(pokedex.map((p) => p.name)).size).toBe(1126);
    expect(pokedex.filter((p) => p.id < 10000).length).toBe(1025);
    expect(pokedex.filter((p) => p.id >= 10000).length).toBe(101);
  });

  it("has valid colors, evolution stages, names, and sprites on every entry", () => {
    for (const pokemon of pokedex) {
      expect(pokemon.name.length).toBeGreaterThan(0);
      expect(validColors.has(pokemon.color)).toBe(true);
      expect([1, 2, 3]).toContain(pokemon.evolutionStage);
      expect(pokemon.types.length).toBe(2);
      expect(pokemon.sprite).toBe(
        `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`,
      );
    }
  });

  it("spot-checks key cleaned names, evolution stages, generations, and Showdown colors", () => {
    expect(byId.get(1001)?.name).toBe("Wo-Chien");
    expect(byId.get(122)?.name).toBe("Mr. Mime");
    expect(byId.get(250)?.name).toBe("Ho-Oh");
    expect(byId.get(772)?.name).toBe("Type: Null");
    expect(byId.get(29)?.name).toBe("Nidoran♀");
    expect(byId.get(83)?.name).toBe("Farfetch’d");
    expect(byId.get(669)?.name).toBe("Flabébé");
    expect(byId.get(745)?.name).toBe("Midday Lycanroc");
    expect(byId.get(10152)?.name).toBe("Dusk Lycanroc");

    expect(byId.get(10100)).toMatchObject({
      name: "Alolan Raichu",
      generation: 7,
      color: "brown",
      evolutionStage: 3,
      types: ["electric", "psychic"],
    });
    expect(byId.get(10103)).toMatchObject({
      name: "Alolan Vulpix",
      generation: 7,
      color: "white",
      evolutionStage: 1,
    });
    expect(byId.get(10162)).toMatchObject({
      name: "Galarian Ponyta",
      generation: 8,
      color: "white",
      evolutionStage: 1,
    });
    expect(byId.get(10177)).toMatchObject({
      name: "Galarian Darmanitan",
      generation: 8,
      color: "white",
      evolutionStage: 2,
    });
    expect(byId.get(10253)).toMatchObject({
      name: "Paldean Wooper",
      generation: 9,
      color: "brown",
      evolutionStage: 1,
    });
    expect(byId.get(10025)).toMatchObject({
      name: "Female Meowstic",
      color: "white",
    });
    expect(byId.get(10184)?.name).toBe("Low Key Toxtricity");
    expect(byId.get(10247)?.name).toBe("White-Striped Basculin");
    expect(byId.get(10123)?.name).toBe("Pom-Pom Oricorio");
  });
});

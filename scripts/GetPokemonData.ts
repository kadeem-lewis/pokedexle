import {
  updatePokemonData,
  type RawPokemon,
  type ShowdownPokedex,
} from "@/utils/DataProcessing";
import { promises as fs } from "fs";

const POKEAPI_GRAPHQL_URL = "https://graphql.pokeapi.co/v1beta2";
const SHOWDOWN_POKEDEX_URL = "https://play.pokemonshowdown.com/data/pokedex.json";

const query = `
query MyQuery {
  pokemon(order_by: { id: asc }) {
    name
    id
    height
    weight
    pokemon_species_id
    pokemontypes {
      type {
        name
      }
    }
    pokemonspecy {
      generation_id
      evolves_from_species_id
      pokemoncolor {
        name
      }
      pokemonspeciesnames(where: { language_id: { _eq: 9 } }) {
        name
      }
    }
    pokemonforms {
      form_name
      is_default
      is_battle_only
      is_mega
      versiongroup {
        generation_id
      }
      pokemonformnames(where: { language_id: { _eq: 9 } }) {
        name
        pokemon_name
      }
    }
  }
}`;

async function fetchPokemonData() {
  try {
    const [pokeApiRes, showdownRes] = await Promise.all([
      fetch(POKEAPI_GRAPHQL_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      }),
      fetch(SHOWDOWN_POKEDEX_URL),
    ]);

    if (!pokeApiRes.ok) {
      throw new Error(`PokéAPI request failed with status ${pokeApiRes.status}`);
    }
    if (!showdownRes.ok) {
      throw new Error(`Pokémon Showdown request failed with status ${showdownRes.status}`);
    }

    const [{ data, errors }, showdownPokedex] = (await Promise.all([
      pokeApiRes.json(),
      showdownRes.json(),
    ])) as [{ data?: { pokemon?: RawPokemon[] }; errors?: unknown }, ShowdownPokedex];

    if (errors) {
      throw new Error(`PokéAPI GraphQL errors: ${JSON.stringify(errors)}`);
    }

    if (data && data.pokemon) {
      const transformedData = updatePokemonData(data.pokemon, showdownPokedex);
      await fs.writeFile("./src/data/pokedex.json", JSON.stringify(transformedData, null, 2));

      console.log(`Pokemon data added (${transformedData.length} entries)`);
    } else {
      console.error("Failed to fetch Pokemon data");
    }
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  }
}

fetchPokemonData();

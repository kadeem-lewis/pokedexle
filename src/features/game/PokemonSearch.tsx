"use client";
import { useState } from "react";
import PokemonCard from "@/components/ui/PokemonCard";
import Fuse from "fuse.js";
import {
  addGuessedItemAtom,
  guessedItemsAtom,
  type Pokemon,
} from "@/atoms/GameAtoms";
import { useSetAtom, useAtomValue } from "jotai";
import { Button } from "@/components/ui/Button";
import { useGameMode } from "@/hooks/useGameMode";
import { pokedex } from "@/constants/pokedex";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/Combobox";
import { buildPokemonSearchEntries, normalizePokemonSearch } from "@/utils/Search";

const searchEntries = buildPokemonSearchEntries(pokedex);
const pokemonFuse = new Fuse(searchEntries, {
  keys: ["searchName", "reversedName", "types"],
  threshold: 0.3,
  ignoreDiacritics: true,
});

export default function PokemonSearch() {
  const [selected, setSelected] = useState<Pokemon | null>(null);
  const [query, setQuery] = useState("");
  const { mode } = useGameMode();
  const guessedItemsByMode = useAtomValue(guessedItemsAtom);
  const guessedItems = mode ? guessedItemsByMode[mode] : [];
  const addNewGuess = useSetAtom(addGuessedItemAtom);

  const normalizedQuery = normalizePokemonSearch(query);
  const filteredItems =
    normalizedQuery === ""
      ? pokedex.slice(0, 6)
      : pokemonFuse
          .search(normalizedQuery)
          .map((res) => res.item.pokemon)
          .slice(0, 6);

  const onInputValueChange = (value: string) => {
    setQuery(value);
    if (value === "") {
      setSelected(null);
    }
  };

  const onValueChange = (pokemon: Pokemon | null) => {
    setSelected(pokemon);
    setQuery(pokemon?.name ?? "");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode && selected && selected.name === query) {
      addNewGuess(selected.id, mode);
      setSelected(null);
      setQuery("");
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="flex items-center gap-4">
        <Combobox
          items={filteredItems}
          filter={null}
          inputValue={query}
          value={selected}
          onInputValueChange={onInputValueChange}
          onValueChange={onValueChange}
          itemToStringLabel={(pokemon) => pokemon.name}
          isItemEqualToValue={(a, b) => a.id === b.id}
        >
          <ComboboxInput
            variant="pokemon"
            className="flex-1"
            aria-label="Search pokémon by name or type..."
          />
          <ComboboxContent>
            <ComboboxEmpty>No Pokémon found</ComboboxEmpty>
            <ComboboxList>
              {(item: Pokemon) => (
                <ComboboxItem
                  key={item.id}
                  value={item}
                  disabled={guessedItems.includes(item.id)}
                >
                  <PokemonCard pokemon={item} />
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Button
          type="submit"
          variant="flat"
          className="flex-none cursor-pointer bg-primary-accent hover:bg-primary-accent-hover"
        >
          Submit
        </Button>
      </form>
    </>
  );
}

"use client";
import { useState } from "react";
import { ComboBox, ComboBoxItem } from "@/components/ui/Combobox";
import PokemonCard from "@/components/ui/PokemonCard";
import Fuse from "fuse.js";
import { addGuessedItemAtom, guessedItemsAtom } from "@/atoms/GameAtoms";
import { Key } from "react-aria-components";
import { useSetAtom, useAtomValue } from "jotai";
import { Button } from "@/components/ui/Button";
import { useGameMode } from "@/hooks/useGameMode";
import { pokedex, pokemonMap } from "@/constants/pokedex";

export default function PokemonSearch() {
  const [selected, setSelected] = useState<Key | null>(null);
  const [query, setQuery] = useState("");
  const { mode } = useGameMode();
  const guessedItems = useAtomValue(guessedItemsAtom)[mode];
  const addNewGuess = useSetAtom(addGuessedItemAtom);

  const fuse = new Fuse(pokedex, {
    keys: ["name", "types"],
    threshold: 0.3,
  });

  const filteredItems =
    query === ""
      ? pokedex.slice(0, 6)
      : fuse
          .search(query)
          .map((res) => ({ ...res.item }))
          .slice(0, 6);

  const onInputChange = (value: string) => {
    setQuery(value);
    if (value === "") {
      setSelected(null);
    }
  };

  const onSelectionChange = (id: Key | null) => {
    setSelected(id);
    const pokemon = typeof id === "number" ? pokemonMap.get(id) : undefined;
    setQuery(pokemon?.name ?? "");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selected !== null && query) {
      const id = typeof selected === "number" ? selected : Number(selected);
      const pokemon = Number.isInteger(id) ? pokemonMap.get(id) : undefined;
      if (pokemon && pokemon.name === query) {
        addNewGuess(pokemon.id, mode);
      }
      setSelected(null);
      setQuery("");
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="my-4 flex flex-row gap-2">
        <ComboBox
          items={filteredItems}
          selectedKey={selected}
          inputValue={query}
          onInputChange={onInputChange}
          onSelectionChange={onSelectionChange}
          disabledKeys={guessedItems}
          aria-label="Search pokémon by name or type..."
        >
          {(item) => (
            <ComboBoxItem textValue={item.name}>
              <PokemonCard pokemon={item} />
            </ComboBoxItem>
          )}
        </ComboBox>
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

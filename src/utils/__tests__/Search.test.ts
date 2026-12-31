import Fuse from "fuse.js";
import { describe, expect, it } from "vitest";
import { pokedex } from "@/constants/pokedex";
import { buildPokemonSearchEntries, normalizePokemonSearch } from "../Search";

describe("normalizePokemonSearch", () => {
  it("normalizes gender symbols, apostrophes, and punctuation while preserving diacritics", () => {
    expect(normalizePokemonSearch("Nidoran♀")).toBe("nidoran f");
    expect(normalizePokemonSearch("Farfetch’d")).toBe("farfetchd");
    expect(normalizePokemonSearch("Type: Null")).toBe("type null");
    expect(normalizePokemonSearch("Paldean Tauros (Blaze Breed)")).toBe(
      "paldean tauros blaze breed",
    );
    expect(normalizePokemonSearch("Flabébé")).toBe("flabébé");
  });
});

describe("buildPokemonSearchEntries + Fuse search", () => {
  const fuse = new Fuse(buildPokemonSearchEntries(pokedex), {
    keys: ["searchName", "reversedName", "types"],
    threshold: 0.3,
    ignoreDiacritics: true,
  });

  const topName = (query: string) =>
    fuse.search(normalizePokemonSearch(query))[0]?.item.pokemon.name;

  it("matches ASCII queries across diacritics, apostrophes, gender tags, punctuation, and reversed word order", () => {
    expect(topName("flabebe")).toBe("Flabébé");
    expect(topName("pau")).toBe("Pa’u Oricorio");
    expect(topName("nidoran f")).toBe("Nidoran (F)");
    expect(topName("mr mime")).toBe("Mr. Mime");
    expect(topName("raichu alola")).toBe("Alolan Raichu");
  });
});

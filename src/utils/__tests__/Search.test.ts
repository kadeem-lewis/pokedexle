import Fuse from "fuse.js";
import { describe, expect, it } from "vitest";
import { pokedex } from "@/constants/pokedex";
import { buildPokemonSearchEntries, normalizePokemonSearch } from "../Search";

describe("normalizePokemonSearch", () => {
  it("maps gender symbols and strips apostrophes and punctuation", () => {
    expect(normalizePokemonSearch("Nidoran♀")).toBe("nidoran f");
    expect(normalizePokemonSearch("Nidoran♂")).toBe("nidoran m");
    expect(normalizePokemonSearch("Farfetch’d")).toBe("farfetchd");
    expect(normalizePokemonSearch("Pa’u Oricorio")).toBe("pau oricorio");
    expect(normalizePokemonSearch("Type: Null")).toBe("type null");
    expect(normalizePokemonSearch("Mr. Mime")).toBe("mr mime");
    expect(normalizePokemonSearch("Wo-Chien")).toBe("wo chien");
    expect(normalizePokemonSearch("Paldean Tauros (Blaze Breed)")).toBe(
      "paldean tauros blaze breed",
    );
  });

  it("preserves diacritics so Fuse ignoreDiacritics handles them", () => {
    expect(normalizePokemonSearch("Flabébé")).toBe("flabébé");
  });
});

describe("buildPokemonSearchEntries + Fuse search", () => {
  const fuse = new Fuse(buildPokemonSearchEntries(pokedex), {
    keys: ["searchName", "reversedName", "types"],
    threshold: 0.3,
    ignoreDiacritics: true,
  });

  const topName = (query: string) => fuse.search(normalizePokemonSearch(query))[0]?.item.pokemon.name;

  it("matches ASCII queries for Unicode and punctuated names with correct ranking", () => {
    expect(topName("flabebe")).toBe("Flabébé");
    expect(topName("farfetchd")).toBe("Farfetch’d");
    expect(topName("sirfetchd")).toBe("Sirfetch’d");
    expect(topName("pau")).toBe("Pa’u Oricorio");
    expect(topName("nidoran f")).toBe("Nidoran (F)");
    expect(topName("nidoran (f)")).toBe("Nidoran (F)");
    expect(topName("nidoran m")).toBe("Nidoran (M)");
    expect(topName("nidoran (m)")).toBe("Nidoran (M)");
    expect(topName("mr mime")).toBe("Mr. Mime");
    expect(topName("type null")).toBe("Type: Null");
    expect(topName("wo chien")).toBe("Wo-Chien");
    expect(topName("ho oh")).toBe("Ho-Oh");
    expect(topName("porygon z")).toBe("Porygon-Z");
  });

  it("matches both normal and reversed word order for regional and alt forms", () => {
    expect(topName("alolan raichu")).toBe("Alolan Raichu");
    expect(topName("raichu alola")).toBe("Alolan Raichu");
    expect(topName("midnight lycanroc")).toBe("Midnight Lycanroc");
    expect(topName("lycanroc midnight")).toBe("Midnight Lycanroc");
    expect(topName("meowstic f")).toBe("Meowstic (F)");
    expect(topName("meowstic (m)")).toBe("Meowstic (M)");
    expect(topName("oinkologne f")).toBe("Oinkologne (F)");
    expect(topName("white striped basculin")).toBe("White-Striped Basculin");
    expect(topName("paldean wooper")).toBe("Paldean Wooper");
    expect(topName("wooper paldea")).toBe("Paldean Wooper");
  });
});

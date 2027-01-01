import { describe, expect, it } from "vitest";
import { getGameModeInfo } from "../useGameMode";

const EMPTY = {
  mode: null,
  gameType: null,
  gameVariant: "daily",
  isDaily: false,
  isUnlimited: false,
};

describe("getGameModeInfo", () => {
  it.each([
    [
      "/_modes/classic/",
      {
        mode: "classic",
        gameType: "classic",
        gameVariant: "daily",
        isDaily: true,
        isUnlimited: false,
      },
    ],
    [
      "/_modes/classic/$day",
      {
        mode: "classic",
        gameType: "classic",
        gameVariant: "daily",
        isDaily: true,
        isUnlimited: false,
      },
    ],
    [
      "/_modes/classic/unlimited",
      {
        mode: "classicUnlimited",
        gameType: "classic",
        gameVariant: "unlimited",
        isDaily: false,
        isUnlimited: true,
      },
    ],
    [
      "/_modes/whosthatpokemon/",
      {
        mode: "whosthatpokemon",
        gameType: "whosthatpokemon",
        gameVariant: "daily",
        isDaily: true,
        isUnlimited: false,
      },
    ],
    [
      "/_modes/whosthatpokemon/$day",
      {
        mode: "whosthatpokemon",
        gameType: "whosthatpokemon",
        gameVariant: "daily",
        isDaily: true,
        isUnlimited: false,
      },
    ],
    [
      "/_modes/whosthatpokemon/unlimited",
      {
        mode: "whosthatpokemonUnlimited",
        gameType: "whosthatpokemon",
        gameVariant: "unlimited",
        isDaily: false,
        isUnlimited: true,
      },
    ],
  ])("resolves %s to its game mode metadata", (routeId, expected) => {
    expect(getGameModeInfo(routeId)).toEqual(expected);
  });

  it.each([undefined, "", "__root__", "/_modes", "/archive", "/", "toString", "constructor"])(
    "returns empty metadata for non-mode or prototype route ID %s",
    (routeId) => {
      expect(getGameModeInfo(routeId)).toEqual(EMPTY);
    },
  );
});

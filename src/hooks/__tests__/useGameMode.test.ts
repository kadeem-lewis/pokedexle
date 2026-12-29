import { describe, expect, it } from "vitest";
import { getGameModeForRouteId, getGameModeInfo } from "../useGameMode";

describe("getGameModeForRouteId", () => {
  it("resolves all /_modes child route IDs to their game mode", () => {
    expect(getGameModeForRouteId("/_modes/classic/")).toBe("classic");
    expect(getGameModeForRouteId("/_modes/classic/$day")).toBe("classic");
    expect(getGameModeForRouteId("/_modes/classic/unlimited")).toBe("classicUnlimited");
    expect(getGameModeForRouteId("/_modes/whosthatpokemon/")).toBe("whosthatpokemon");
    expect(getGameModeForRouteId("/_modes/whosthatpokemon/$day")).toBe("whosthatpokemon");
    expect(getGameModeForRouteId("/_modes/whosthatpokemon/unlimited")).toBe(
      "whosthatpokemonUnlimited",
    );
  });

  it("returns null for non-mode routes, undefined, and prototype keys", () => {
    expect(getGameModeForRouteId(undefined)).toBeNull();
    expect(getGameModeForRouteId("")).toBeNull();
    expect(getGameModeForRouteId("__root__")).toBeNull();
    expect(getGameModeForRouteId("/_modes")).toBeNull();
    expect(getGameModeForRouteId("/archive")).toBeNull();
    expect(getGameModeForRouteId("/")).toBeNull();
    expect(getGameModeForRouteId("toString")).toBeNull();
    expect(getGameModeForRouteId("constructor")).toBeNull();
  });
});

describe("getGameModeInfo", () => {
  it("returns full metadata for daily and unlimited route IDs", () => {
    expect(getGameModeInfo("/_modes/classic/")).toEqual({
      mode: "classic",
      gameType: "classic",
      gameVariant: "daily",
      isDaily: true,
      isUnlimited: false,
    });
    expect(getGameModeInfo("/_modes/classic/$day")).toEqual({
      mode: "classic",
      gameType: "classic",
      gameVariant: "daily",
      isDaily: true,
      isUnlimited: false,
    });
    expect(getGameModeInfo("/_modes/classic/unlimited")).toEqual({
      mode: "classicUnlimited",
      gameType: "classic",
      gameVariant: "unlimited",
      isDaily: false,
      isUnlimited: true,
    });
    expect(getGameModeInfo("/_modes/whosthatpokemon/")).toEqual({
      mode: "whosthatpokemon",
      gameType: "whosthatpokemon",
      gameVariant: "daily",
      isDaily: true,
      isUnlimited: false,
    });
    expect(getGameModeInfo("/_modes/whosthatpokemon/$day")).toEqual({
      mode: "whosthatpokemon",
      gameType: "whosthatpokemon",
      gameVariant: "daily",
      isDaily: true,
      isUnlimited: false,
    });
    expect(getGameModeInfo("/_modes/whosthatpokemon/unlimited")).toEqual({
      mode: "whosthatpokemonUnlimited",
      gameType: "whosthatpokemon",
      gameVariant: "unlimited",
      isDaily: false,
      isUnlimited: true,
    });
  });

  it("returns empty metadata when route ID is not a game mode route", () => {
    const empty = {
      mode: null,
      gameType: null,
      gameVariant: "daily",
      isDaily: false,
      isUnlimited: false,
    };
    expect(getGameModeInfo(undefined)).toEqual(empty);
    expect(getGameModeInfo("/archive")).toEqual(empty);
    expect(getGameModeInfo("__root__")).toEqual(empty);
  });
});

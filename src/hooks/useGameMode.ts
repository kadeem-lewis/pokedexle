import { useMatches } from "@tanstack/react-router";
import { DailyMode } from "@/generated/prisma/enums";
import type { FileRoutesById } from "@/routeTree.gen";

export type GameMode =
  | "classic"
  | "classicUnlimited"
  | "whosthatpokemon"
  | "whosthatpokemonUnlimited";

export type GameVariant = "daily" | "unlimited";

export type GameModeInfo = {
  mode: GameMode | null;
  gameType: DailyMode | null;
  gameVariant: GameVariant;
  isUnlimited: boolean;
  isDaily: boolean;
};

type ModeRouteId = Extract<keyof FileRoutesById, `/_modes/${string}`>;

export const DAILY_MODE_VALUES: readonly string[] = Object.values(DailyMode);

export const DAILY_MODE_LABELS: Record<DailyMode, string> = {
  classic: "Classic",
  whosthatpokemon: "Who's That Pokémon?",
};

export function isDailyMode(mode: string | null): mode is DailyMode {
  return mode !== null && DAILY_MODE_VALUES.includes(mode);
}

export function isUnlimitedMode(
  mode: string | null,
): mode is Exclude<GameMode, DailyMode> {
  return mode === "classicUnlimited" || mode === "whosthatpokemonUnlimited";
}

export const ROUTE_GAME_MODES = {
  "/_modes/classic/": "classic",
  "/_modes/classic/$day": "classic",
  "/_modes/classic/unlimited": "classicUnlimited",
  "/_modes/whosthatpokemon/": "whosthatpokemon",
  "/_modes/whosthatpokemon/$day": "whosthatpokemon",
  "/_modes/whosthatpokemon/unlimited": "whosthatpokemonUnlimited",
} as const satisfies Record<ModeRouteId, GameMode>;

export const GAME_MODE_INFO: Record<GameMode, GameModeInfo> = {
  classic: {
    mode: "classic",
    gameType: "classic",
    gameVariant: "daily",
    isDaily: true,
    isUnlimited: false,
  },
  classicUnlimited: {
    mode: "classicUnlimited",
    gameType: "classic",
    gameVariant: "unlimited",
    isDaily: false,
    isUnlimited: true,
  },
  whosthatpokemon: {
    mode: "whosthatpokemon",
    gameType: "whosthatpokemon",
    gameVariant: "daily",
    isDaily: true,
    isUnlimited: false,
  },
  whosthatpokemonUnlimited: {
    mode: "whosthatpokemonUnlimited",
    gameType: "whosthatpokemon",
    gameVariant: "unlimited",
    isDaily: false,
    isUnlimited: true,
  },
};

const EMPTY_GAME_MODE_INFO: GameModeInfo = {
  mode: null,
  gameType: null,
  gameVariant: "daily",
  isDaily: false,
  isUnlimited: false,
};

/**
 * Resolves a committed TanStack Router route ID under `/_modes` to its `GameMode`.
 * Returns `null` for non-mode routes (e.g. during teardown when leaving `/_modes`).
 */
export function getGameModeForRouteId(
  routeId: string | undefined,
): GameMode | null {
  if (routeId && Object.hasOwn(ROUTE_GAME_MODES, routeId)) {
    return ROUTE_GAME_MODES[routeId as ModeRouteId];
  }
  return null;
}

export function getGameModeInfo(routeId: string | undefined): GameModeInfo {
  const mode = getGameModeForRouteId(routeId);
  return mode ? GAME_MODE_INFO[mode] : EMPTY_GAME_MODE_INFO;
}

export function useGameMode(): GameModeInfo {
  const childRouteId = useMatches({
    select: (matches) => {
      const layoutIndex = matches.findIndex((m) => m.routeId === "/_modes");
      return layoutIndex === -1 ? undefined : matches[layoutIndex + 1]?.routeId;
    },
  });

  return getGameModeInfo(childRouteId);
}

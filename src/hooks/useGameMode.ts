import { useLocation } from "@tanstack/react-router";
import { DailyMode } from "@/generated/prisma/enums";

export type GameMode =
  | "classic"
  | "classicUnlimited"
  | "whosthatpokemon"
  | "whosthatpokemonUnlimited";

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

const modeLookup: Record<string, Record<string, GameMode>> = {
  classic: {
    daily: "classic",
    unlimited: "classicUnlimited",
  },
  whosthatpokemon: {
    daily: "whosthatpokemon",
    unlimited: "whosthatpokemonUnlimited",
  },
};

//TODO: This needs to be stricter but I can't implement that until I refactor routing
export function useGameMode() {
  const currentPath = useLocation({ select: (l) => l.pathname });

  const [type, variant] = currentPath.split("/").filter(Boolean);

  const gameVariant = variant === "unlimited" ? "unlimited" : "daily";

  const gameType = modeLookup[type] ? type as DailyMode : null;

  const mode = modeLookup[type]?.[gameVariant] || null;

  const isUnlimited = mode === modeLookup[type]?.unlimited;
  const isDaily = mode === modeLookup[type]?.daily;

  return { mode, gameType, gameVariant, isUnlimited, isDaily };
}

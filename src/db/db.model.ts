import { Dexie } from "dexie";
import type { Table } from "dexie";
import type { DailyMode } from "@/generated/prisma/enums";

export const GameStatus = {
  ACTIVE: "active",
  WON: "won",
  LOST: "lost",
  PENDING: "pending",
} as const;

type GameStatusType = (typeof GameStatus)[keyof typeof GameStatus];
export type PersistedGameStatus = Exclude<GameStatusType, "pending">;

export type DailyEntry = {
  day: number;
  date: string; // "yyyy-MM-dd"
  mode: DailyMode;
  pokemonId: number;
};

export type ProgressEntry = {
  day: number;
  date: string; // "yyyy-MM-dd"
  mode: DailyMode;
  guessedIds: number[];
  attempts: number;
  state: PersistedGameStatus;
  completedAt?: string;
  submittedAt?: string;
  countsTowardDailyStats: boolean;
};

export const db = new Dexie("pokedexle") as Dexie & {
  dailies: Table<DailyEntry, [number, DailyMode]>;
  progress: Table<ProgressEntry, [number, DailyMode]>;
};

db.version(1).stores({
  dailies: "&[day+mode], &[date+mode], [mode+date]",
  progress: "&[day+mode], &[date+mode], [state+mode], mode",
});

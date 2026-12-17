import { format, parseISO } from "date-fns";
import { atom } from "jotai";
import { atomWithObservable } from "jotai/utils";
import { liveQuery } from "dexie";
import { createSerializer, parseAsStringLiteral } from "nuqs";
import { DailyMode } from "@/app/generated/prisma/enums";
import {
  DAILY_MODES,
  fetchArchiveForMode,
  type ArchiveEntry,
} from "@/db/dailyService";
import { todayAtom } from "./DailyAtoms";

export const DEFAULT_ARCHIVE_MODE: DailyMode = DailyMode.classic;

export const archiveModeParser = parseAsStringLiteral(DAILY_MODES)
  .withDefault(DEFAULT_ARCHIVE_MODE)
  .withOptions({ clearOnDefault: false });

export const serializeArchive = createSerializer({
  mode: archiveModeParser,
});

type ArchiveItem = ArchiveEntry & {
  dayStr: string;
  formattedDate: string;
};

/**
 * Format a `yyyy-MM-dd` calendar date string into a readable label like `"November 6th, 2026"`.
 */
export function formatArchiveDate(dateStr: string): string {
  return format(parseISO(dateStr), "PPP");
}

export const archiveModeAtom = atom<DailyMode>(DEFAULT_ARCHIVE_MODE);
archiveModeAtom.debugLabel = "archiveModeAtom";

const noClientDb = {
  subscribe() {
    return { unsubscribe() {} };
  },
};

/**
 * Live view of all archived daily puzzles (strictly before today) for the active `archiveModeAtom`.
 * `undefined` = loading / not yet mounted on client.
 */
export const archiveAtom = atomWithObservable<ArchiveItem[] | undefined>(
  (get) => {
    const today = get(todayAtom);
    if (today === null) return noClientDb;

    const mode = get(archiveModeAtom);
    return liveQuery(async () => {
      const entries = await fetchArchiveForMode(mode, today);
      return entries.map((entry) => ({
        ...entry,
        dayStr: String(entry.day),
        formattedDate: formatArchiveDate(entry.date),
      }));
    });
  },
  { initialValue: undefined },
);
archiveAtom.debugLabel = "archiveAtom";

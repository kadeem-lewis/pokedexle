import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { DailyMode } from "@/generated/prisma/enums";

export const SORT_LABELS = ["newest", "oldest"] as const;
export const DIALOG_TITLES = [
  "rules",
  "about",
  "stats",
  "support",
  "settings",
] as const;

export const dialogTitleSchema = z.enum(DIALOG_TITLES);

export const archiveSearchSchema = z.object({
  q: z.coerce.string().optional().catch(undefined),
  order: z.enum(SORT_LABELS).optional().catch(undefined),
  mode: z.enum(DailyMode).optional().catch(undefined),
});

export const modesSearchSchema = z.object({
  dialog: dialogTitleSchema.optional().catch(undefined),
});

export const unlimitedSearchSchema = z.object({
  x: z.coerce.string().optional().catch(undefined),
});

/**
 * Parse a positive integer `$day` route parameter, throwing TanStack Router `notFound()` otherwise.
 */
export function parseDayParam(day: string): number {
  const dayNumber = Number(day);
  if (!/^\d+$/.test(day) || dayNumber < 1) {
    throw notFound();
  }
  return dayNumber;
}

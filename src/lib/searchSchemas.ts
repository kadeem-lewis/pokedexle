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

export const archiveSearchSchema = z.object({
  q: z.coerce.string().optional().catch(undefined),
  order: z.enum(SORT_LABELS).optional().catch(undefined),
  mode: z.enum(DailyMode).optional().catch(undefined),
});

export const modesSearchSchema = z.object({
  dialog: z.enum(DIALOG_TITLES).optional().catch(undefined),
});

export const unlimitedSearchSchema = z.object({
  x: z.coerce.string().optional().catch(undefined),
});

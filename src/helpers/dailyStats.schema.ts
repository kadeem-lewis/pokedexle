import { z } from "zod";
import { DailyMode } from "@/generated/prisma/enums";

export const dailyStatsQuerySchema = z.object({
  mode: z.enum(DailyMode),
  day: z.coerce.number().int().positive(),
});

export type DailyStatsQuery = z.infer<typeof dailyStatsQuerySchema>;

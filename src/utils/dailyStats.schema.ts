import { z } from "zod";
import { DailyMode } from "@/generated/prisma/enums";
import { DEFAULT_ATTEMPTS } from "@/constants";

export const dailyStatsQuerySchema = z.object({
  mode: z.enum(DailyMode),
  day: z.coerce.number().int().positive(),
});

export type DailyStatsQuery = z.infer<typeof dailyStatsQuerySchema>;

export const dailyStatsSubmitSchema = z
  .object({
    day: z.number().int().positive(),
    mode: z.enum(DailyMode),
    won: z.boolean(),
    guesses: z.number().int().min(1).max(DEFAULT_ATTEMPTS).nullable(),
  })
  .refine((data) => (data.won ? data.guesses !== null : data.guesses === null), {
    message: "Winning submissions require guesses in range; losses require null",
  });

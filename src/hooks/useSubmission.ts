// src/hooks/useDailySubmission.ts
import { useEffect, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { z } from "zod";
import { GameStatus, type ProgressEntry } from "@/db/db.model";
import { markDailyProgressSubmitted } from "@/db/dailyService";
import { dailyQueryOptions, submitDailyStats } from "@/helpers/dailyStats.functions";
import type { dailyStatsSubmitSchema } from "@/helpers/dailyStats.schema";

type DailyStatsSubmit = z.infer<typeof dailyStatsSubmitSchema>;

/**
 * Submits a completed daily or archive puzzle once, marks it submitted in Dexie,
 * and updates the TanStack Query cache with the returned community stats.
 */
export function useSubmission(entry: ProgressEntry | null | undefined) {
  const queryClient = useQueryClient();
  const inFlightKeyRef = useRef<string | null>(null);

  const { mutate } = useMutation({
    mutationFn: (data: DailyStatsSubmit) => submitDailyStats({ data }),
    retry: 2,
    onSuccess: async (summary) => {
      // Keep the Dexie write in onSuccess (not mutationFn) so retries never
      // re-POST just because a local IndexedDB write failed.
      queryClient.setQueryData(
        dailyQueryOptions({ mode: summary.mode, day: summary.day }).queryKey,
        summary,
      );
      await markDailyProgressSubmitted(summary.day, summary.mode);
    },
    onError: (error) => {
      inFlightKeyRef.current = null;
      console.error("Failed to submit daily stats", error);
    },
  });

  useEffect(() => {
    if (!entry || entry.state === GameStatus.ACTIVE || entry.submittedAt) return;

    const key = `${entry.mode}:${entry.day}`;
    // Prevents duplicate POSTs while in flight (and under React StrictMode in dev).
    if (inFlightKeyRef.current === key) return;
    inFlightKeyRef.current = key;

    const won = entry.state === GameStatus.WON;
    mutate({
      day: entry.day,
      mode: entry.mode,
      won,
      guesses: won ? entry.guessedIds.length : null,
    });
  }, [entry, mutate]);
}

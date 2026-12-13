"use client";
import { useEffect } from "react";
import { syncDailies } from "@/db/dailyService";
import { getLocalDateString } from "@/helpers/Date";

/**
 * Copies missing daily puzzles from the server into Dexie once on app load. Renders nothing.
 */
export default function DailySync() {
  useEffect(() => {
    const controller = new AbortController();

    syncDailies(getLocalDateString(), controller.signal).catch((error) => {
      // An aborted fetch rejects too; that's expected on unmount, not a failure.
      if (!controller.signal.aborted) {
        console.error("Failed to sync dailies", error);
      }
    });

    return () => controller.abort();
  }, []);

  return null;
}

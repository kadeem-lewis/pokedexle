"use client";
import { useEffect } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { globalStreakAtom, validateStreakAtom } from "@/atoms/StatsAtoms";
import { getLocalDateString } from "@/helpers/Date";

/**
 * Validates the persisted global streak against today's date on site load
 * and whenever the browser tab becomes visible again. Renders nothing.
 */
export default function StreakSync() {
  // Keep globalStreakAtom mounted so atomWithStorage stays synced with localStorage across tabs.
  useAtomValue(globalStreakAtom);
  const validateStreak = useSetAtom(validateStreakAtom);

  useEffect(() => {
    const runValidation = () => {
      validateStreak(getLocalDateString());
    };

    runValidation();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        runValidation();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [validateStreak]);

  return null;
}

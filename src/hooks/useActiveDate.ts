"use client";
import { useEffect, useState } from "react";
import { differenceInMilliseconds, startOfTomorrow } from "date-fns";
import { useSearchParams } from "next/navigation";
import { getLocalDateString, isValidDateString } from "@/helpers/Date";

/**
 * Resolve the active puzzle date (`?date=` if valid and <= today, otherwise local today)
 * and keep `localToday` fresh across midnight or tab visibility changes.
 */
export function useActiveDate() {
  const searchParams = useSearchParams();
  const [localToday, setLocalToday] = useState<string>(() =>
    getLocalDateString(),
  );

  useEffect(() => {
    const refreshToday = () => {
      const current = getLocalDateString();
      setLocalToday((prev) => (prev === current ? prev : current));
    };

    const msUntilMidnight = Math.max(
      1000,
      differenceInMilliseconds(startOfTomorrow(), new Date()) + 1000,
    );
    const midnightTimer = setTimeout(refreshToday, msUntilMidnight);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshToday();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(midnightTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [localToday]);

  const paramDate = searchParams.get("date");
  const isAllowedParamDate =
    paramDate !== null &&
    isValidDateString(paramDate) &&
    paramDate <= localToday;

  const activeDate = isAllowedParamDate ? paramDate : localToday;

  return {
    activeDate,
    localToday,
  };
}

import { CalendarDate, parseDate } from "@internationalized/date";
import { format, isValid, parse } from "date-fns";

export const DATE_FORMAT = "yyyy-MM-dd";
const DATE_STRING_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Format a Date into a local `yyyy-MM-dd` calendar date string.
 */
export function getLocalDateString(date: Date = new Date()): string {
  return format(date, DATE_FORMAT);
}

/**
 * Return today's date in UTC as a `yyyy-MM-dd` string, independent of runtime timezone.
 */
export function getUtcTodayDateString(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Return tomorrow's date in UTC as a `yyyy-MM-dd` string, independent of runtime timezone.
 */
export function getUtcTomorrowDateString(now: Date = new Date()): string {
  const utcTomorrow = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1),
  );
  return utcTomorrow.toISOString().slice(0, 10);
}

/**
 * Check whether a string is a valid `yyyy-MM-dd` calendar date.
 */
export function isValidDateString(value: string): boolean {
  if (!DATE_STRING_REGEX.test(value)) return false;

  const parsed = parse(value, DATE_FORMAT, new Date());
  return isValid(parsed) && format(parsed, DATE_FORMAT) === value;
}

/**
 * Parse a `yyyy-MM-dd` string into a `@internationalized/date` `CalendarDate`.
 * Temporary helper for the React Aria archive calendar until migrated to Base UI.
 */
export function tryToCalendarDate(value: string): CalendarDate | null {
  if (!isValidDateString(value)) return null;

  return parseDate(value);
}

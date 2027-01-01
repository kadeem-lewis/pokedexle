import { addDays, differenceInCalendarDays, format, isValid, parse } from "date-fns";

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

function parseDateString(value: string): Date | null {
  if (!DATE_STRING_REGEX.test(value)) return null;

  const parsed = parse(value, DATE_FORMAT, new Date());
  return isValid(parsed) && format(parsed, DATE_FORMAT) === value ? parsed : null;
}

/**
 * Check whether a string is a valid `yyyy-MM-dd` calendar date.
 */
export function isValidDateString(value: string): boolean {
  return parseDateString(value) !== null;
}

/**
 * Return every `yyyy-MM-dd` calendar date strictly between `startDate` and `endDate`.
 * Returns an empty array when `endDate` is on or before `startDate + 1 day`, or if either date is invalid.
 */
export function getDatesBetweenExclusive(startDate: string, endDate: string): string[] {
  const start = parseDateString(startDate);
  const end = parseDateString(endDate);
  if (!start || !end) {
    return [];
  }

  const diffDays = differenceInCalendarDays(end, start);

  if (diffDays <= 1) return [];

  const dates: string[] = [];
  for (let offset = 1; offset < diffDays; offset++) {
    dates.push(format(addDays(start, offset), DATE_FORMAT));
  }
  return dates;
}

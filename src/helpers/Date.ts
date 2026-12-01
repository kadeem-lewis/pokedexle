import { CalendarDate, parseDate } from "@internationalized/date";
import { format, isValid, parse } from "date-fns";

const DATE_STRING_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_MIDNIGHT_REGEX =
  /^(\d{4}-\d{2}-\d{2})T00:00:00(?:\.\d+)?(?:Z|[+-]00:00)$/i;

/**
 * Parse a `yyyy-MM-dd` string as a local calendar Date without UTC offset shifts.
 */
function parseCalendarDateString(value: string): Date | null {
  if (!DATE_STRING_REGEX.test(value)) return null;

  const parsed = parse(value, "yyyy-MM-dd", new Date());
  if (!isValid(parsed) || format(parsed, "yyyy-MM-dd") !== value) {
    return null;
  }

  return parsed;
}

/**
 * Coerce a `Date` or date string (such as `yyyy-MM-dd` from D1/SQLite) into a `Date`,
 * returning `null` if the input cannot be parsed as a valid date.
 */
export function tryCoerceToDate(value: Date | string): Date | null {
  if (value instanceof Date) {
    return isValid(value) ? value : null;
  }

  const trimmed = value.trim();
  if (!trimmed) return null;

  const calendarDate = parseCalendarDateString(trimmed);
  if (calendarDate) return calendarDate;

  const isoMidnightMatch = ISO_MIDNIGHT_REGEX.exec(trimmed);
  if (isoMidnightMatch) {
    return parseCalendarDateString(isoMidnightMatch[1]);
  }

  const parsed = new Date(trimmed);
  return isValid(parsed) ? parsed : null;
}

/**
 * Coerce a `Date` or date string into a valid `Date`, throwing on invalid input.
 */
export function coerceToDate(value: Date | string): Date {
  const parsed = tryCoerceToDate(value);
  if (!parsed) {
    throw new Error(`Invalid date value: ${String(value)}`);
  }
  return parsed;
}

/**
 * Coerce a `Date` or date string into a `yyyy-MM-dd` string for SQLite/D1 storage,
 * returning `null` if the input is invalid.
 */
export function tryToDateString(value: Date | string): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;

    if (DATE_STRING_REGEX.test(trimmed)) {
      return parseCalendarDateString(trimmed) ? trimmed : null;
    }

    const isoMidnightMatch = ISO_MIDNIGHT_REGEX.exec(trimmed);
    if (isoMidnightMatch) {
      return parseCalendarDateString(isoMidnightMatch[1])
        ? isoMidnightMatch[1]
        : null;
    }
  }

  const parsed = tryCoerceToDate(value);
  return parsed ? format(parsed, "yyyy-MM-dd") : null;
}

/**
 * Coerce a `Date` or date string into a `yyyy-MM-dd` string, throwing on invalid input.
 */
export function toDateString(value: Date | string): string {
  const formatted = tryToDateString(value);
  if (!formatted) {
    throw new Error(`Invalid date value: ${String(value)}`);
  }
  return formatted;
}

/**
 * Coerce a `Date` or date string into a `@internationalized/date` `CalendarDate`,
 * returning `null` if the input is invalid.
 */
export function tryToCalendarDate(value: Date | string): CalendarDate | null {
  const dateString = tryToDateString(value);
  if (!dateString) return null;

  return parseDate(dateString);
}

import type { Temporal } from 'temporal-polyfill';

/*
 * The app stores two kinds of date values, and they must not be mixed:
 *
 * - Calendar dates ("YYYY-MM-DD", e.g. application_date): a day with no time
 *   zone. Modelled as Temporal.PlainDate.
 * - Instants (ISO strings with an offset, e.g. interview_date, created_at,
 *   updated_at from timestamptz columns): a point in time. Modelled as
 *   Temporal.Instant and shown in the user's time zone.
 *
 * Functions that depend on the time zone take it as a parameter that
 * defaults to the system zone, so tests can pin it.
 *
 * Runtime: the global Temporal. Browsers without it get `temporal-polyfill`
 * installed before the app renders (src/lib/temporal.ts); Node 26 has it
 * natively. Types come from `temporal-polyfill` (type-only import).
 */

export type { Temporal };

/** The runtime Temporal namespace (native or installed polyfill). */
export function temporal(): typeof Temporal {
  return (globalThis as unknown as { Temporal: typeof Temporal }).Temporal;
}

export function localTimeZone(): string {
  return temporal().Now.timeZoneId();
}

function tryParse<T>(parse: () => T): T | null {
  try {
    return parse();
  } catch {
    return null;
  }
}

/** Parses an ISO instant (must include Z or an offset); null if invalid. */
export function parseInstant(
  value: string | null | undefined
): Temporal.Instant | null {
  return value ? tryParse(() => temporal().Instant.from(value)) : null;
}

/**
 * The local calendar day of a stored value: a calendar date is taken as is;
 * an instant is converted to the day it falls on in `timeZone`.
 */
export function toLocalDate(
  value: string | null | undefined,
  timeZone: string = localTimeZone()
): Temporal.PlainDate | null {
  if (!value) return null;
  const instant = parseInstant(value);
  if (instant) return instant.toZonedDateTimeISO(timeZone).toPlainDate();
  return tryParse(() =>
    temporal().PlainDate.from(value, { overflow: 'reject' })
  );
}

/** An instant as a date and time in `timeZone`; null if invalid. */
export function toLocalDateTime(
  value: string | null | undefined,
  timeZone: string = localTimeZone()
): Temporal.ZonedDateTime | null {
  return parseInstant(value)?.toZonedDateTimeISO(timeZone) ?? null;
}

/** Today's date in `timeZone`, as "YYYY-MM-DD" (the value a date input expects). */
export function todayISO(timeZone: string = localTimeZone()): string {
  return temporal().Now.plainDateISO(timeZone).toString();
}

/**
 * A stored instant as the value a `<input type="datetime-local">` expects
 * ("YYYY-MM-DDTHH:mm", wall-clock time in `timeZone`). '' if missing or
 * invalid.
 */
export function toDateTimeLocalValue(
  value: string | null | undefined,
  timeZone: string = localTimeZone()
): string {
  return (
    toLocalDateTime(value, timeZone)
      ?.toPlainDateTime()
      .toString({ smallestUnit: 'minute' }) ?? ''
  );
}

/**
 * A `datetime-local` input value (wall-clock time in `timeZone`) as an ISO
 * instant for storage. undefined if empty or invalid. For a wall-clock time
 * skipped or repeated by a DST change, the earlier matching instant is used.
 */
export function fromDateTimeLocalValue(
  value: string,
  timeZone: string = localTimeZone()
): string | undefined {
  if (!value) return undefined;
  const dateTime = tryParse(() =>
    temporal().PlainDateTime.from(value, { overflow: 'reject' })
  );
  return dateTime
    ?.toZonedDateTime(timeZone, { disambiguation: 'earlier' })
    .toInstant()
    .toString();
}

/** Orders instants chronologically; invalid or missing values sort last. */
export function compareInstants(
  a: string | null | undefined,
  b: string | null | undefined
): number {
  const left = parseInstant(a);
  const right = parseInstant(b);
  if (!left || !right) return left ? -1 : right ? 1 : 0;
  return temporal().Instant.compare(left, right);
}

/** Orders calendar dates; invalid or missing values sort last. */
export function compareCalendarDates(
  a: string | null | undefined,
  b: string | null | undefined
): number {
  const left = a ? tryParse(() => temporal().PlainDate.from(a)) : null;
  const right = b ? tryParse(() => temporal().PlainDate.from(b)) : null;
  if (!left || !right) return left ? -1 : right ? 1 : 0;
  return temporal().PlainDate.compare(left, right);
}

import {
  localTimeZone,
  temporal,
  toLocalDate,
  toLocalDateTime,
  type Temporal,
} from './dates';

/*
 * Display formatting for stored date values. Accepts either a calendar date
 * ("YYYY-MM-DD") or an ISO instant; see dates.ts for the distinction.
 * Invalid or missing values format as ''.
 */

/** "Oct 14" within the current year, "Oct 14, 2025" otherwise. */
export function formatShortDate(
  value: string | null | undefined,
  timeZone: string = localTimeZone(),
  today: Temporal.PlainDate = temporal().Now.plainDateISO(timeZone)
): string {
  const date = toLocalDate(value, timeZone);
  if (!date) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(date.year === today.year ? {} : { year: 'numeric' }),
  });
}

/** "Oct 14, 2026". */
export function formatLongDate(
  value: string | null | undefined,
  timeZone: string = localTimeZone()
): string {
  return (
    toLocalDate(value, timeZone)?.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }) ?? ''
  );
}

/** "Oct 15, 2026, 1:00 PM" in `timeZone`; instants only. */
export function formatDateTime(
  value: string | null | undefined,
  timeZone: string = localTimeZone()
): string {
  return (
    toLocalDateTime(value, timeZone)?.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }) ?? ''
  );
}
